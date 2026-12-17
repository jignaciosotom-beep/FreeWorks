from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from proyectos.models import Cliente, Proyecto, Entregable, Comentario


class Command(BaseCommand):
    help = 'Carga datos de demostracion para FreeWorks'

    def handle(self, *args, **options):
        hoy = timezone.localdate()

        datos = [
            ('TecnoSur', 'contacto@tecnosur.example',
             'Desarrollo sitio web', 'en_progreso', 'alta', 15),

            ('Patagonia Digital', 'contacto@patagonia.example',
             'Diseno de identidad visual', 'finalizado', 'media', 5),

            ('Comercial Austral', 'contacto@austral.example',
             'Sistema de inventario', 'en_progreso', 'alta', -5),

            ('EcoMarket', 'contacto@ecomarket.example',
             'Tienda virtual', 'pendiente', 'media', 30),

            ('Sur Creativo', 'contacto@surcreativo.example',
             'Campana de marketing', 'en_progreso', 'baja', 20),
        ]

        for nombre, correo, titulo, estado, prioridad, dias in datos:
            cliente, _ = Cliente.objects.get_or_create(
                correo=correo,
                defaults={'nombre': nombre}
            )

            proyecto, _ = Proyecto.objects.get_or_create(
                cliente=cliente,
                nombre=titulo,
                defaults={
                    'descripcion': f'Proyecto freelance para {nombre}.',
                    'fecha_inicio': hoy - timedelta(days=20),
                    'fecha_limite': hoy + timedelta(days=dias),
                    'estado': estado,
                    'prioridad': prioridad,
                }
            )

            tareas = [
                'Planificacion inicial',
                'Desarrollo de propuesta',
                'Entrega final',
            ]

            for i, tarea in enumerate(tareas):
                completado = (
                    estado == 'finalizado'
                    or (estado == 'en_progreso' and i == 0)
                )

                Entregable.objects.get_or_create(
                    proyecto=proyecto,
                    nombre=tarea,
                    defaults={
                        'descripcion': f'Actividad: {tarea}',
                        'fecha_entrega': (
                            proyecto.fecha_limite
                            - timedelta(days=(2-i)*3)
                        ),
                        'archivo': f'entregable_{i+1}.pdf',
                        'completado': completado,
                    }
                )

            Comentario.objects.get_or_create(
                proyecto=proyecto,
                autor=nombre,
                contenido='Gracias por mantener actualizado el avance.'
            )

        self.stdout.write(
            self.style.SUCCESS(
                'Datos de demostracion cargados correctamente.'
            )
        )
