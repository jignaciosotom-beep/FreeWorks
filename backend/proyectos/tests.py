from datetime import timedelta
from django.utils import timezone
from rest_framework.test import APITestCase
from .models import Cliente, Proyecto, Entregable, Comentario


class FreeWorksTests(APITestCase):

    def setUp(self):
        self.hoy = timezone.localdate()

        self.cliente = Cliente.objects.create(
            nombre='Cliente de prueba',
            correo='prueba@example.com'
        )

        self.proyecto = Proyecto.objects.create(
            cliente=self.cliente,
            nombre='Proyecto de prueba',
            descripcion='Pruebas automatizadas',
            fecha_inicio=self.hoy,
            fecha_limite=self.hoy + timedelta(days=10),
            estado='en_progreso',
            prioridad='alta'
        )

    def test_progreso_sin_entregables(self):
        self.assertEqual(self.proyecto.progreso, 0)

    def test_calculo_progreso(self):
        for completado in [True, False]:
            Entregable.objects.create(
                proyecto=self.proyecto,
                nombre='Entregable de prueba',
                descripcion='Prueba de progreso',
                fecha_entrega=self.hoy,
                completado=completado
            )

        self.assertEqual(self.proyecto.progreso, 50)

    def test_proyecto_atrasado(self):
        self.proyecto.fecha_limite = self.hoy - timedelta(days=1)
        self.proyecto.save()
        self.assertEqual(self.proyecto.estado_actual, 'atrasado')

    def test_entregable_atrasado(self):
        entregable = Entregable.objects.create(
            proyecto=self.proyecto,
            nombre='Entrega vencida',
            descripcion='Prueba de alerta',
            fecha_entrega=self.hoy - timedelta(days=1)
        )

        self.assertTrue(entregable.atrasado)

        entregable.completado = True
        entregable.save()

        self.assertFalse(entregable.atrasado)

    def test_listado_proyectos(self):
        respuesta = self.client.get('/api/proyectos/')
        self.assertEqual(respuesta.status_code, 200)

    def test_validacion_fechas(self):
        respuesta = self.client.post('/api/proyectos/', {
            'cliente': self.cliente.id,
            'nombre': 'Proyecto invalido',
            'descripcion': 'Prueba de validacion',
            'fecha_inicio': str(self.hoy),
            'fecha_limite': str(self.hoy - timedelta(days=1)),
            'estado': 'pendiente',
            'prioridad': 'media'
        }, format='json')

        self.assertEqual(respuesta.status_code, 400)

    def test_registro_cliente(self):
        respuesta = self.client.post('/api/clientes/', {
            'nombre': 'Nuevo cliente',
            'correo': 'nuevo@example.com'
        }, format='json')

        self.assertEqual(respuesta.status_code, 201)

    def test_registro_comentario(self):
        respuesta = self.client.post('/api/comentarios/', {
            'proyecto': self.proyecto.id,
            'autor': 'Cliente de prueba',
            'contenido': 'Comentario de prueba'
        }, format='json')

        self.assertEqual(respuesta.status_code, 201)
        self.assertEqual(Comentario.objects.count(), 1)

    def test_cambio_estado(self):
        respuesta = self.client.patch(
            f'/api/proyectos/{self.proyecto.id}/',
            {'estado': 'finalizado'},
            format='json'
        )

        self.assertEqual(respuesta.status_code, 200)
        self.proyecto.refresh_from_db()
        self.assertEqual(self.proyecto.estado, 'finalizado')
