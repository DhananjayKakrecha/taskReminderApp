from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .pagination import DashboardTaskPagination
from django.shortcuts import get_object_or_404

from .models import Task
from .serializers import TaskSerializer, TaskCreateUpdateSerializer
from .services import create_task, update_task, complete_task, dashboard_stats, filter_tasks
from .permissions import IsTaskOwner

from core.utils import success_response, error_response


class TaskListCreateAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        tasks = Task.objects.filter(assigned_to=request.user)
        serializer = TaskSerializer(tasks, many=True)
        return success_response(serializer.data)

    def post(self, request):
        serializer = TaskCreateUpdateSerializer(data=request.data)
        if serializer.is_valid():
            task = create_task(request.user, serializer.validated_data)
            return success_response(TaskSerializer(task).data, "Task created", 201)
        return error_response(serializer.errors, "Validation failed")


class TaskDetailAPIView(APIView):
    permission_classes = [IsAuthenticated, IsTaskOwner]

    def get_object(self, request, pk):
        task = get_object_or_404(Task, pk=pk)
        self.check_object_permissions(request, task)
        return task

    def get(self, request, pk):
        task = self.get_object(request, pk)
        return success_response(TaskSerializer(task).data)

    def put(self, request, pk):
        task = self.get_object(request, pk)
        serializer = TaskCreateUpdateSerializer(task, data=request.data)
        if serializer.is_valid():
            task = update_task(task, serializer.validated_data)
            return success_response(TaskSerializer(task).data)
        return error_response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, pk):
        task = self.get_object(request, pk)
        serializer = TaskCreateUpdateSerializer(task, data=request.data, partial=True)
        if serializer.is_valid():
            task = update_task(task, serializer.validated_data)
            return success_response(TaskSerializer(task).data)
        return error_response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        task = self.get_object(request, pk)
        task.delete()
        return success_response({"message": "Task deleted successfully"}, status=status.HTTP_204_NO_CONTENT)


class TaskCompleteAPIView(APIView):
    permission_classes = [IsAuthenticated, IsTaskOwner]

    def patch(self, request, pk):
        task = get_object_or_404(Task, pk=pk)
        self.check_object_permissions(request, task)
        task = complete_task(task)
        return success_response(TaskSerializer(task).data)


class TaskDashboardAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = Task.objects.filter(assigned_to=request.user)

        # ✅ Sorting
        sort_by = request.GET.get("sort_by", "created_at")
        order = request.GET.get("order", "desc")

        allowed_fields = ["deadline", "priority", "created_at", "title"]

        if sort_by not in allowed_fields:
            sort_by = "created_at"

        if sort_by == "priority":
            priority_order = {
                "LOW": 1,
                "MEDIUM": 2,
                "HIGH": 3,
                "CRITICAL": 4,
            }

            from django.db.models import Case, When, IntegerField

            qs = qs.annotate(
                priority_rank=Case(
                    *[When(priority=k, then=v) for k, v in priority_order.items()],
                    output_field=IntegerField(),
                )
            )

            sort_field = "priority_rank"
            if order == "desc":
                sort_field = f"-{sort_field}"

            qs = qs.order_by(sort_field)
        else:
            if order == "desc":
                sort_by = f"-{sort_by}"
            qs = qs.order_by(sort_by)

        # ✅ Pagination
        paginator = DashboardTaskPagination()
        paginated_qs = paginator.paginate_queryset(qs, request)

        serializer = TaskSerializer(paginated_qs, many=True)
        return paginator.get_paginated_response(serializer.data)



class TaskFilterAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        priority = request.GET.get("priority")
        deadline = request.GET.get("deadline")
        group = request.GET.get("group")

        tasks = filter_tasks(request.user, priority, deadline, group)
        serializer = TaskSerializer(tasks, many=True)

        return success_response(serializer.data)

