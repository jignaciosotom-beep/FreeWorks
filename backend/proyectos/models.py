from django.db import models
from django.core.exceptions import ValidationError
from django.utils import timezone


class Cliente(models.Model):
    nombre = models.CharField(max_length=150)
    correo = models.EmailField(unique=True)

    def __str__(self):
        return self.nombre


class Proyecto(models.Model):
    class Estado(models.TextChoices):
        PENDIENTE = 'pendiente', 'Pendiente'
        EN_PROGRESO = 'en_progreso', 'En progreso'
        FINALIZADO = 'finalizado', 'Finalizado'
        ATRASADO = 'atrasado', 'Atrasado'

    class Prioridad(models.TextChoices):
        BAJA = 'baja', 'Baja'
        MEDIA = 'media', 'Media'
        ALTA = 'alta', 'Alta'

    cliente = models.ForeignKey(
        Cliente,
        on_delete=models.PROTECT,
        related_name='proyectos'
    )
    nombre = models.CharField(max_length=200)
    descripcion = models.TextField()
    fecha_inicio = models.DateField()
    fecha_limite = models.DateField()
    estado = models.CharField(
        max_length=20,
        choices=Estado.choices,
        default=Estado.PENDIENTE
    )
    prioridad = models.CharField(
        max_length=10,
        choices=Prioridad.choices,
        default=Prioridad.MEDIA
    )

    def clean(self):
        if self.fecha_inicio and self.fecha_limite:
            if self.fecha_limite < self.fecha_inicio:
                raise ValidationError(
                    'La fecha limite no puede ser anterior al inicio.'
                )

    @property
    def progreso(self):
        total = self.entregables.count()
        if total == 0:
            return 0
        completados = self.entregables.filter(
            completado=True
        ).count()
        return round(completados * 100 / total)

    @property
    def estado_actual(self):
        if self.estado == self.Estado.FINALIZADO:
            return self.Estado.FINALIZADO
        if self.fecha_limite < timezone.localdate():
            return self.Estado.ATRASADO
        return self.estado

    def __str__(self):
        return self.nombre


class Entregable(models.Model):
    proyecto = models.ForeignKey(
        Proyecto,
        on_delete=models.CASCADE,
        related_name='entregables'
    )
    nombre = models.CharField(max_length=200)
    descripcion = models.TextField()
    fecha_entrega = models.DateField()
    archivo = models.CharField(
        max_length=255,
        blank=True,
        default=''
    )
    completado = models.BooleanField(default=False)

    @property
    def atrasado(self):
        return (
            not self.completado
            and self.fecha_entrega < timezone.localdate()
        )

    def __str__(self):
        return self.nombre


class Comentario(models.Model):
    proyecto = models.ForeignKey(
        Proyecto,
        on_delete=models.CASCADE,
        related_name='comentarios'
    )
    autor = models.CharField(max_length=150)
    contenido = models.TextField()
    fecha = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.autor
