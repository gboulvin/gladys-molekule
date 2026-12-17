# Molekule

Controle sus purificadores de aire Molekule desde Gladys a través de la nube de Molekule: encendido, velocidad del ventilador y vida del filtro.

## Instalación

En Gladys, abra **Integraciones** y luego la tienda de integraciones externas. Busque **Molekule** y haga clic en **Instalar**. Espere a que arranque el contenedor.

## Configuración

Abra la pestaña **Configuración** e introduzca el correo y la contraseña de su cuenta de la aplicación Molekule. Opcionalmente ajuste el intervalo de actualización (mínimo un minuto) y el umbral de filtro bajo (10 % por defecto). Guarde y use **Probar la conexión**. La integración solo funciona a través de la nube de Molekule: no hay conexión local.

## Uso

Abra la pestaña **Descubrimiento** y añada sus purificadores. Cada uno tiene tres funciones: **Encendido**, **Velocidad del ventilador** (1 a 6) y **Vida restante del filtro** (%, solo lectura). La calidad del aire no se expone.

## Escenas y paneles

**Activadores**: _Filtro bajo_ (la vida del filtro baja al umbral configurado) y _Purificador sin conexión_ (un purificador pierde la conexión con la nube). Cada uno se dispara una vez, al cambiar el estado, y se puede filtrar por purificador.

**Acciones**: _Encender o apagar un purificador_, _Ajustar la velocidad del ventilador_ (1 a 6) y _Actualizar los purificadores_.

**Widget** _Purificadores Molekule_: velocidad y filtro de cada purificador (en vivo), su conexión y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-molekule/issues). Nunca publique su contraseña ni sus tokens.
