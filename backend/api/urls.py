from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    BookViewSet, UserViewSet, IssueBookView, LoginView, 
    UserInfoView, IssueRecordViewSet, DashboardStatsView,
    BookRequestViewSet
)

router = DefaultRouter()
router.register(r'books', BookViewSet)
router.register(r'users', UserViewSet)
router.register(r'issue-records', IssueRecordViewSet)
router.register(r'requests', BookRequestViewSet)


urlpatterns = [
    path('', include(router.urls)),
    path('issue/', IssueBookView.as_view(), name='issue-book'),
    path('stats/', DashboardStatsView.as_view(), name='dashboard-stats'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/me/', UserInfoView.as_view(), name='user-info'),
]


