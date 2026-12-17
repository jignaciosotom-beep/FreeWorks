from rest_framework import serializers
from .models import Cliente, Proyecto, Entregable, Comentario


class ClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cliente
        fields = '__all__'


class EntregableSerializer(serializers.ModelSerializer):
    atrasado = serializers.BooleanField(read_only=True)

    class Meta:
        model = Entregable
        fields = '__all__'


class ComentarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comentario
        fields = '__all__'
        read_only_fields = ['fecha']


class ProyectoSerializer(serializers.ModelSerializer):
    cliente_nombre = serializers.CharField(
        source='cliente.nombre',
        read_only=True
    )
    progreso = serializers.IntegerField(read_only=True)
    estado_actual = serializers.CharField(read_only=True)
    entregables = EntregableSerializer(many=True, read_only=True)
    comentarios = ComentarioSerializer(many=True, read_only=True)

    class Meta:
        model = Proyecto
        fields = '__all__'

    def validate(self, attrs):
        inicio = attrs.get(
            'fecha_inicio',
            getattr(self.instance, 'fecha_inicio', None)
        )
        limite = attrs.get(
            'fecha_limite',
            getattr(self.instance, 'fecha_limite', None)
        )

        if inicio and limite and limite < inicio:
            raise serializers.ValidationError({
                'fecha_limite': 'No puede ser anterior a la fecha de inicio.'
            })

        return attrs
