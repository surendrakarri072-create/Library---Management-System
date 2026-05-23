from django.db.models import Sum
from rest_framework import viewsets, status, generics, permissions
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.authtoken.models import Token
from rest_framework.authtoken.views import ObtainAuthToken
from django.utils import timezone
from datetime import timedelta
from .models import Book, User, IssueRecord, BookRequest
from .serializers import BookSerializer, UserSerializer, IssueRecordSerializer, BookRequestSerializer

class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all()
    serializer_class = BookSerializer

    def get_queryset(self):
        queryset = Book.objects.all()
        q = self.request.query_params.get('q')
        if q:
            queryset = queryset.filter(title__icontains=q) | queryset.filter(author__icontains=q)
        return queryset

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAdminUser]

    def perform_create(self, serializer):
        roll_no = serializer.validated_data.get('roll_no')
        
        # Auto-generate roll_no if not provided
        if not roll_no:
            last_user = User.objects.filter(roll_no__startswith='lib').order_by('-roll_no').first()
            if last_user and last_user.roll_no:
                try:
                    last_num = int(last_user.roll_no.replace('lib', ''))
                    new_roll_no = f"lib{last_num + 1:03d}"
                except ValueError:
                    new_roll_no = "lib001"
            else:
                new_roll_no = "lib001"
            user = serializer.save(roll_no=new_roll_no)
        else:
            user = serializer.save()

        # Allow setting custom password during creation, fallback to member123
        password = self.request.data.get('password')
        if password:
            user.set_password(password)
        else:
            user.set_password('member123')
        user.save()

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def set_password(self, request, pk=None):
        user = self.get_object()
        new_password = request.data.get('password')
        if not new_password:
            return Response({"error": "Password is required"}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(new_password)
        user.save()
        return Response({"message": "Password updated successfully"})

class BookRequestViewSet(viewsets.ModelViewSet):
    queryset = BookRequest.objects.all()
    serializer_class = BookRequestSerializer

    def get_queryset(self):
        queryset = BookRequest.objects.all().order_by('-request_date')
        if not self.request.user.is_staff:
            queryset = queryset.filter(user=self.request.user)
        return queryset

    def perform_create(self, serializer):
        # Auto-assign the user to the request
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def approve(self, request, pk=None):
        book_request = self.get_object()
        if book_request.status != 'PENDING':
            return Response({"error": "Only pending requests can be approved"}, status=status.HTTP_400_BAD_REQUEST)
        
        book = book_request.book
        if book.available_count <= 0:
            return Response({"error": "Book is out of stock"}, status=status.HTTP_400_BAD_REQUEST)

        # Create IssueRecord
        IssueRecord.objects.create(
            user=book_request.user,
            book=book,
            status='ISSUED',
            due_date=timezone.now().date() + timedelta(days=1)
        )

        # Update book count
        book.available_count -= 1
        book.save()

        # Update request status
        book_request.status = 'APPROVED'
        book_request.save()

        return Response({"message": "Request approved and book issued"})

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def reject(self, request, pk=None):
        book_request = self.get_object()
        if book_request.status != 'PENDING':
            return Response({"error": "Only pending requests can be rejected"}, status=status.HTTP_400_BAD_REQUEST)
        
        book_request.status = 'REJECTED'
        book_request.save()
        return Response({"message": "Request rejected"})

class DashboardStatsView(generics.GenericAPIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        return Response({
            'total_books': Book.objects.count(),
            'total_users': User.objects.filter(is_staff=False).count(),
            'total_issued': IssueRecord.objects.filter(status='ISSUED').count(),
            'total_returned': IssueRecord.objects.filter(status='RETURNED').count(),
            'pending_requests': BookRequest.objects.filter(status='PENDING').count(),
            'total_fine': IssueRecord.objects.aggregate(Sum('fine_amount'))['fine_amount__sum'] or 0,
        })

class IssueRecordViewSet(viewsets.ModelViewSet):
    queryset = IssueRecord.objects.all()
    serializer_class = IssueRecordSerializer

    def get_queryset(self):
        queryset = IssueRecord.objects.all()
        # If not staff, only see their own records
        if not self.request.user.is_staff:
            queryset = queryset.filter(user=self.request.user)
            
        status = self.request.query_params.get('status')
        if status:
            queryset = queryset.filter(status=status)
        return queryset

    @action(detail=True, methods=['post'])
    def return_book(self, request, pk=None):
        record = self.get_object()
        
        # Allow staff OR the member who issued the book to return it
        if not request.user.is_staff and record.user_id != request.user.id:
            return Response({"error": "You can only return books issued to you"}, status=status.HTTP_403_FORBIDDEN)

        if record.status == 'RETURNED':
            return Response({"error": "This book has already been returned"}, status=status.HTTP_400_BAD_REQUEST)
        
        record.status = 'RETURNED'
        record.return_date = timezone.now().date()
        
        if record.due_date and record.return_date > record.due_date:
            days_late = (record.return_date - record.due_date).days
            record.fine_amount = days_late * 20
            
        record.save()

        # Update book availability
        book = record.book
        book.available_count += 1
        book.save()

        msg = f"Book returned successfully. Fine: {record.fine_amount} rupees" if record.fine_amount > 0 else "Book returned successfully"
        return Response({"message": msg, "status": "RETURNED", "fine_amount": record.fine_amount})

class IssueBookView(generics.CreateAPIView):
    serializer_class = IssueRecordSerializer

    def create(self, request, *args, **kwargs):
        book_id = request.data.get('book')
        # Default to current user if not provided or if user is not staff
        user_id = request.data.get('user')
        
        if not request.user.is_staff or not user_id:
            user = request.user
        else:
            try:
                user = User.objects.get(id=user_id)
            except User.DoesNotExist:
                return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
        
        try:
            book = Book.objects.get(id=book_id)
        except Book.DoesNotExist:
            return Response({"error": "Book not found"}, status=status.HTTP_404_NOT_FOUND)

        if book.available_count <= 0:
            return Response({"error": "This book is currently out of stock"}, status=status.HTTP_400_BAD_REQUEST)

        # Create issue record
        record = IssueRecord.objects.create(user=user, book=book, status='ISSUED', due_date=timezone.now().date() + timedelta(days=1))
        
        # Update book availability
        book.available_count -= 1
        book.save()

        serializer = self.get_serializer(record)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class LoginView(ObtainAuthToken):
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, created = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'user_id': user.pk,
            'username': user.username,
            'is_staff': user.is_staff
        })

class UserInfoView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    def get_object(self):
        return self.request.user
