from django.db.models import Count, Q
from .models import Task


def create_task(user, data):
    return Task.objects.create(
        assigned_to=user,
        title=data.get("title"),
        group=data.get("group"),
        deadline=data.get("deadline"),
        priority=data.get("priority"),
        assigned_to_names=data.get("assigned_to_names"),
    )



def update_task(task, data):
    for field, value in data.items():
        setattr(task, field, value)
    task.save()
    return task



def complete_task(task):
    task.status = Task.Status.COMPLETED
    task.save()
    return task


def dashboard_stats(user):
    return {
        "total_tasks": Task.objects.filter(assigned_to=user).count(),
        "completed_tasks": Task.objects.filter(
            assigned_to=user, status=Task.Status.COMPLETED
        ).count(),
        "pending_tasks": Task.objects.filter(
            assigned_to=user, status=Task.Status.PENDING
        ).count(),
        "by_priority": Task.objects.filter(assigned_to=user)
        .values("priority")
        .annotate(count=Count("id")),
    }


def filter_tasks(user, priority=None, deadline=None, group=None):
    qs = Task.objects.filter(assigned_to=user)

    if priority:
        qs = qs.filter(priority=priority)

    if group:
        qs = qs.filter(group__icontains=group)

    if deadline:
        qs = qs.filter(deadline__date=deadline)

    return qs
