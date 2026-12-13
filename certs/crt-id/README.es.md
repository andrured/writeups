---
title: "Certified Red Team Infra Dev (CRT-ID) — Qué demostré"
type: cert-summary
platform: cwl
status: n/a
difficulty: n/a
date: 2026-12
mitre: [T1090.002, T1071.001, T1105, T1036]
tools: [nginx]
lang: es
---

# Certified Red Team Infra Dev (CRT-ID) — Qué demostré
> 🇬🇧 [English version](README.md)

**Emisor:** CyberWarFare Labs · **Fecha:** 2026-12 · **Verificar:** <https://labs.cyberwarfare.live/credential/achievement/6b1f018aba125e8c16d467b3>

## Qué evalúa
Certificación práctica sobre el desarrollo de infraestructura de red team. El candidato trabaja la capa de manejo de tráfico de un engagement: el redirector que se interpone entre el entorno objetivo y los servicios de backend del operador. Cubre decidir qué tráfico se deja pasar, mantener el backend real fuera de la vista, hacer que la infraestructura parezca actividad web normal y entregar payloads de forma controlada. El énfasis está en entender cómo encajan las piezas y por qué existe cada decisión de diseño, no en explotar vulnerabilidades.

Esta página se limita a las habilidades y técnicas demostradas. No contiene walkthrough del lab, datos del entorno, configuración, credenciales ni flags, conforme a las reglas de la certificación.

## Conceptos demostrados

### Por qué existen los redirectors
- Un redirector es un front end desechable colocado delante de los servidores de C2 o de payloads. El tráfico del lado del objetivo solo toca al redirector; si lo descubren, bloquean o queman, se reemplaza sin perder el backend.
- Separa la infraestructura en niveles: nodos de borde expuestos y de corta vida, y servicios de backend duraderos que nunca son alcanzables directamente desde la red objetivo.
- Centraliza la política. Las decisiones sobre quién llega al backend se toman en un punto estrecho y no en el backend mismo.

### Filtrado de tráfico legítimo frente a no deseado
- Solo el tráfico que coincide con el perfil esperado se reenvía al backend. Todo lo demás, como escáneres, analistas, crawlers y peticiones mal dirigidas, recibe la respuesta de un servidor web corriente.
- Se combinan varias señales independientes (red de origen, características del cliente, ruta solicitada, tasa de peticiones) para que ninguna comprobación débil cargue sola con la decisión.
- El control de tasa de peticiones limita la enumeración y el sondeo ruidoso contra el borde expuesto.
- Una lección importante: los atributos que aporta el cliente son triviales de falsificar. Sirven como una capa más del tradecraft del operador, pero nunca como control de seguridad por sí solos.

### Mezclarse con el tráfico web normal
- El borde muestra un comportamiento web verosímil: una respuesta por defecto inocua, rutas de apariencia ordinaria y uso estándar del protocolo en puertos web.
- **Mínima exposición:** el borde expone solo lo indispensable, y su papel dentro de la infraestructura no debe poder deducirse desde fuera.
- **Separación entre interfaz e implementación:** la estructura pública no refleja cómo está organizada la infraestructura por dentro.

### Entrega de payloads
- Los payloads se alojan en un backend que no da a internet, y el redirector los obtiene y los retransmite solo a los clientes que cumplen la política.
- **Desacoplamiento entre niveles:** el backend puede cambiar o reemplazarse sin cambios visibles en la capa expuesta.

## Técnicas demostradas
| Técnica | ATT&CK | Qué se demostró (a nivel de concepto) | Cómo se detecta | Hardening |
|---|---|---|---|---|
| Proxy externo e infraestructura de redirectors | T1090.002 | Usar un host intermediario para retransmitir tráfico a un backend oculto, con infraestructura por niveles y filtrado de peticiones en el borde | Logs de proxy y servidor web con un host que reenvía a un backend y responde distinto según el cliente; NetFlow con flujos pareados tipo relay; dominios recién registrados o de baja reputación y certificados emitidos recientemente en el borde; redirecciones a sitios sin relación en rutas con aspecto de payload | Filtrado de egress y destinos en lista permitida; inspección TLS donde la política lo permita; reputación y antigüedad de dominios; feeds de threat intel sobre rangos de hosting conocidos; revisión de configuraciones de reverse proxy en el propio entorno |
| Protocolo de capa de aplicación sobre protocolos web | T1071.001 | Tráfico de C2 y de payloads transportado sobre HTTP(S) para parecerse a navegación rutinaria, con filtrado por perfil de cliente y por tasa | Análisis de beaconing (intervalos regulares, poco jitter, tamaños de respuesta uniformes); user-agents raros o fijos; patrones de URI repetitivos; huellas JA3/JA4 y anomalías TLS que no coinciden con el cliente declarado; relaciones petición/respuesta inusuales por host | Egress web obligatorio a través de proxy; listas permitidas de user-agent y huellas TLS de referencia; analítica DNS y web de conexiones periódicas; no usar el user-agent como señal de confianza |
| Transferencia de herramientas hacia el objetivo | T1105 | Entregar un payload desde un backend protegido al objetivo a través del redirector solo cuando la petición cumple la política | Descargas de scripts o ejecutables desde dominios poco comunes o vistos por primera vez; discrepancias entre content-type y extensión; telemetría de endpoint de un proceso que descarga y luego ejecuta un archivo; logs de proxy con destinos nuevos | Bloquear o aislar en sandbox las descargas de ejecutables y scripts en el proxy; control de aplicaciones (AppLocker/WDAC); reglas EDR sobre cadenas descarga-y-ejecución; restringir qué procesos pueden salir a internet |
| Enmascaramiento | T1036 | Hacer que el borde y sus rutas parezcan contenido web ordinario, ocultando la ubicación real del almacenamiento tras un nombre público neutro | Nombres públicos cuyo tipo de contenido no coincide con el recurso; rutas de apariencia inocua que devuelven contenido tipo payload solo a ciertos clientes; comportamiento del servidor inconsistente entre perfiles de cliente; inspección de contenido que encuentra material ejecutable tras URLs inocuas | Inspección de content-type y magic bytes en el proxy; detonación en sandbox de archivos descargados; hunting de hosts con respuestas divergentes según el cliente; lista permitida estricta de destinos |

## Habilidades demostradas
- Diseñar infraestructura de red team por niveles, donde el borde expuesto es prescindible y el backend nunca es alcanzable directamente.
- Razonar qué ve un defensor en cada capa y dar forma a la infraestructura para que sea silenciosa sin ser frágil.
- Separar el nombre público de la organización interna, y combinar varias señales débiles en una política de acceso resistente.
- Entender por qué los atributos controlados por el cliente son malos controles de seguridad, y aplicarlo desde el lado defensivo.
- Traducir cada decisión de infraestructura a lógica de detección y una recomendación concreta de hardening.

## Herramientas
Un reverse proxy Nginx usado como redirector, más herramientas generales de web, redes y VPN.
