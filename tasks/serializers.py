from rest_framework import serializers
from .models import Task
import pytz
from django.utils import timezone

class TaskSerializer(serializers.ModelSerializer):
    assigned_to = serializers.ReadOnlyField(source="assigned_to.username")

    class Meta:
        model = Task
        fields = [
            "id",
            "title",
            "deadline",
            "group",
            "priority",
            "status",
            "assigned_to",
            "assigned_to_names",
            "created_at",
            "updated_at",
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)

        # ✅ Always send UTC ISO format
        if instance.deadline:
            data["deadline"] = instance.deadline.astimezone(pytz.UTC).isoformat()

        data["created_at"] = instance.created_at.astimezone(pytz.UTC).isoformat()
        data["updated_at"] = instance.updated_at.astimezone(pytz.UTC).isoformat()

        return data



class TaskCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = ["title", "deadline", "group", "priority", "assigned_to_names"]

    def validate_deadline(self, value):
        if not value:
            return value

        # ✅ If frontend sends naive datetime, treat it as LOCAL IST and convert to UTC
        if timezone.is_naive(value):
            ist = pytz.timezone("Asia/Kolkata")
            value = ist.localize(value)  # interpret as IST
            value = value.astimezone(pytz.UTC)  # convert to UTC

        return value

