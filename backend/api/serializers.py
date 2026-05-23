from rest_framework import serializers
from .models import Book, User, IssueRecord, BookRequest

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'phone', 'roll_no', 'is_staff']

class BookSerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = '__all__'
        read_only_fields = ['available_count']

class IssueRecordSerializer(serializers.ModelSerializer):
    user_name = serializers.ReadOnlyField(source='user.username')
    book_title = serializers.ReadOnlyField(source='book.title')
    book_author = serializers.ReadOnlyField(source='book.author')

    class Meta:
        model = IssueRecord
        fields = ['id', 'user', 'user_name', 'book', 'book_title', 'book_author', 'issue_date', 'due_date', 'return_date', 'fine_amount', 'status']

class BookRequestSerializer(serializers.ModelSerializer):
    user_name = serializers.ReadOnlyField(source='user.username')
    book_title = serializers.ReadOnlyField(source='book.title')

    class Meta:
        model = BookRequest
        fields = ['id', 'user', 'user_name', 'book', 'book_title', 'request_date', 'status']
        read_only_fields = ['user']

