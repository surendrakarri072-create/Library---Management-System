from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Book, IssueRecord

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        (None, {'fields': ('phone',)}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        (None, {'fields': ('phone',)}),
    )

@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'isbn', 'quantity', 'available_count')
    search_fields = ('title', 'author', 'isbn')

@admin.register(IssueRecord)
class IssueRecordAdmin(admin.ModelAdmin):
    list_display = ('user', 'book', 'issue_date', 'return_date', 'status')
    list_filter = ('status', 'issue_date')
    search_fields = ('user__username', 'book__title')
