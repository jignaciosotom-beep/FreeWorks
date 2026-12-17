from django.db.models import Q
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Cliente, Proyecto, Entregable, Comentario
from .serializers import (
    ClienteSerializer,
    ProyectoSerializer,
    EntregableSerializer,
    ComentarioSerializer,
)


class ClienteViewSet(viewsets.ModelViewSet):
    queryset = Cliente.objects.all().order_by('nombre')
    serializer_class = ClienteSerializer


class ProyectoViewSet(viewsets.ModelViewSet):
    serializer_class = ProyectoSerializer

    def get_queryset(self):
        queryset = Proyecto.objects.select_related(
            'cliente'
        ).prefetch_related(
            'entregables', 'comentarios'
        ).order_by('fecha_limite')

        cliente = self.request.query_params.get('cliente')
        prioridad = self.request.query_params.get('prioridad')
        estado = self.request.query_params.get('estado')
        buscar = self.request.query_params.get('buscar')

        if cliente:
            queryset = queryset.filter(cliente_id=cliente)

        if prioridad:
            queryset = queryset.filter(prioridad=prioridad)

        if buscar:
            queryset = queryset.filter(
                Q(nombre__icontains=buscar) |
                Q(entregables__nombre__icontains=buscar)
            ).distinct()

        if estado:
            ids = [
                proyecto.pk for proyecto in queryset
                if proyecto.estado_actual == estado
            ]
            queryset = queryset.filter(pk__in=ids)

        return queryset

    @action(detail=False, methods=['get'])
    def resumen(self, request):
        proyectos = list(Proyecto.objects.all())
        total = len(proyectos)

        return Response({
            'total': total,
            'pendientes': sum(
                p.estado_actual == 'pendiente' for p in proyectos
            ),
            'en_progreso': sum(
                p.estado_actual == 'en_progreso' for p in proyectos
            ),
            'finalizados': sum(
                p.estado_actual == 'finalizado' for p in proyectos
            ),
            'atrasados': sum(
                p.estado_actual == 'atrasado' for p in proyectos
            ),
            'progreso_promedio': round(
                sum(p.progreso for p in proyectos) / total
            ) if total else 0,
        })


class EntregableViewSet(viewsets.ModelViewSet):
    queryset = Entregable.objects.all().order_by('fecha_entrega')
    serializer_class = EntregableSerializer

    @action(detail=False, methods=['get'])
    def atrasados(self, request):
        entregables = [
            e for e in self.get_queryset() if e.atrasado
        ]
        return Response(
            self.get_serializer(entregables, many=True).data
        )


class ComentarioViewSet(viewsets.ModelViewSet):
    queryset = Comentario.objects.all().order_by('-fecha')
    serializer_class = ComentarioSerializer
