---
title: "Certified AD Red Team Specialist (AD-RTS) — Qué demostré"
type: cert-summary
platform: cwl
status: n/a
difficulty: n/a
date: 2026-12
mitre: [T1590.002, T1046, T1087.002, T1069.002, T1190, T1059, T1059.001, T1558.004, T1110.002, T1134.001, T1003.001, T1552.001, T1552.002, T1649, T1550.002, T1021, T1021.002, T1114.002, T1078]
tools: [nmap, dig, ldapsearch, impacket, hashcat, certipy, pypykatz, burpsuite]
lang: es
---

# Certified AD Red Team Specialist (AD-RTS) — Qué demostré
> 🇬🇧 [English version](README.md)

**Emisor:** CyberWarFare Labs · **Fecha:** 2026-12 · **Verificar:** <https://labs.cyberwarfare.live/credential/achievement/6b1b8a822addb03ed56eba37>

## Qué evalúa
Certificación práctica en la que el candidato compromete de punta a punta un entorno de Active Directory con varios hosts. Cubre reconocimiento externo e interno, acceso inicial mediante debilidades de identidad y web, escalada de privilegios, acceso a credenciales, abuso de AD Certificate Services, movimiento lateral y acceso a datos de alto valor. El énfasis está en encadenar malas configuraciones y mala higiene de credenciales, no en explotar vulnerabilidades novedosas.

Esta página se limita a las habilidades y técnicas demostradas. No contiene walkthrough del lab, datos del entorno, credenciales ni flags, conforme a las reglas de la certificación.

## Técnicas demostradas

### Reconocimiento y descubrimiento
| Técnica | ATT&CK | Cómo se detecta | Hardening |
|---|---|---|---|
| Enumeración DNS, incluidas solicitudes de transferencia de zona | T1590.002 | Logs del servidor DNS con consultas AXFR/IXFR desde hosts que no son secundarios autorizados | Restringir transferencias de zona a secundarios definidos; filtrar DNS en el perímetro |
| Descubrimiento de servicios de red | T1046 | Alertas de IDS/NetFlow por barridos de puertos y versiones; ráfagas de denegaciones en el firewall | Segmentación de red; exponer solo servicios necesarios; limitar la tasa de escaneos |
| Descubrimiento de cuentas y grupos de dominio por LDAP | T1087.002, T1069.002 | Binds LDAP anónimos o inusuales en los controladores de dominio; alto volumen de consultas LDAP desde un host | Deshabilitar binds LDAP anónimos; monitorear el volumen de consultas LDAP; lectura del directorio con mínimo privilegio |

### Acceso inicial
| Técnica | ATT&CK | Cómo se detecta | Hardening |
|---|---|---|---|
| Vulnerabilidad en aplicación web que lleva a ejecución de código | T1190 | Logs de WAF y del servidor web con peticiones anómalas; errores de la aplicación; intérpretes de comandos lanzados por el proceso worker web | Parches y desarrollo seguro; WAF; mantener los secretos fuera de la aplicación y de su configuración; app pools con mínimos privilegios |
| AS-REP roasting de cuentas sin preautenticación Kerberos | T1558.004 | Event 4768 con tipo de preautenticación 0; auditoría de cuentas con `DONT_REQ_PREAUTH` | Exigir preautenticación en todas las cuentas; contraseñas largas y aleatorias en cualquier excepción |
| Cracking de contraseñas offline | T1110.002 | Difícil de ver offline; detectar el roasting previo y logons inesperados con la cuenta recuperada | Política de contraseñas robusta y listas de contraseñas prohibidas; MFA; contraseñas largas y aleatorias en cuentas de servicio o gMSA |
| Uso de cuentas válidas con credenciales recuperadas | T1078 | Logons de viaje imposible o desde orígenes atípicos (Events 4624/4625); primer acceso a servicios sensibles | MFA donde sea posible; higiene de credenciales; alertar sobre uso anómalo de cuentas |

### Ejecución y escalada de privilegios
| Técnica | ATT&CK | Cómo se detecta | Hardening |
|---|---|---|---|
| Abuso de intérpretes de comandos y scripts, incluido PowerShell | T1059, T1059.001 | Script block logging (Event 4104); creación de procesos (4688 / Sysmon 1) con cadenas padre-hijo inusuales, como un servicio o proceso web lanzando una shell | Constrained Language Mode; AppLocker/WDAC; AMSI; restringir funciones peligrosas de servicios de base de datos y web |
| Suplantación de tokens de acceso mediante privilegios de cuentas de servicio | T1134.001 | Eventos de uso de privilegios (4673/4674); creación anómala de named pipes; procesos hijos SYSTEM de cuentas de servicio | Quitar privilegios de impersonación innecesarios; ejecutar servicios con cuentas virtuales o gMSA; aplicar parches |

### Acceso a credenciales
| Técnica | ATT&CK | Cómo se detecta | Hardening |
|---|---|---|---|
| Volcado de credenciales de la memoria de LSASS con binarios firmados del sistema | T1003.001 | Sysmon Event 10 (acceso a LSASS); rundll32 cargando una exportación de minidump tipo comsvcs; alertas de acceso a memoria en EDR | Credential Guard; protección LSA (RunAsPPL); reglas ASR contra robo de credenciales de LSASS; cobertura EDR |
| Credenciales en archivos y scripts | T1552.001 | Auditoría de acceso a scripts y tareas programadas; escaneo de secretos en hosts y recursos compartidos | Eliminar credenciales embebidas; usar gestor de secretos o gMSA; auditar tareas programadas |
| Credenciales en el registro y secretos protegidos localmente | T1552.002 | Auditoría de acceso al registro en claves de aplicaciones; llamadas de descifrado DPAPI desde procesos inesperados | No guardar credenciales de dominio en local; evitar DPAPI de ámbito máquina para secretos; entrega de secretos desde un vault |
| Abuso de plantillas vulnerables de AD Certificate Services para falsificar identidad | T1649 | Eventos 4886/4887 en la CA donde el subject alternative name solicitado no coincide con el solicitante; logons con certificado de cuentas privilegiadas | Quitar el subject suministrado por el solicitante en plantillas de autenticación; exigir aprobación del manager; mapeo fuerte de certificados; auditar plantillas con herramientas de auditoría PKI |

### Movimiento lateral
| Técnica | ATT&CK | Cómo se detecta | Hardening |
|---|---|---|---|
| Pass-the-hash | T1550.002 | Event 4624 logon tipo 3 con NTLM en cuentas privilegiadas; NTLM desde orígenes inesperados | Grupo Protected Users; administración por niveles; LAPS; restringir o deshabilitar NTLM |
| Servicios remotos y recursos administrativos compartidos | T1021, T1021.002 | Acceso a recursos admin (5140/5145); creación remota de servicios o procesos; logons de protocolos de administración remota | Bloquear SMB/RPC entre estaciones y servidores; restringir administradores locales; reglas de firewall en el host |

### Recolección
| Técnica | ATT&CK | Cómo se detecta | Hardening |
|---|---|---|---|
| Recolección de correo remoto | T1114.002 | Logs de auditoría del servidor de correo con una cuenta leyendo muchos buzones | Mínimo privilegio en los permisos sobre buzones y alertas ante accesos masivos; auditoría de buzones; no guardar credenciales en el correo |

## Habilidades demostradas
- Mapear un entorno AD desconocido desde fuera y desde dentro, y priorizar qué atacar.
- Encadenar pequeñas malas configuraciones (identidad, servicios, certificados, almacenamiento de secretos) hasta el compromiso total del dominio.
- Detectar y abusar debilidades de AD Certificate Services, y saber auditarlas y corregirlas.
- Avanzar en hosts Windows endurecidos con métodos living-off-the-land entendiendo la telemetría que generan.
- Traducir cada paso ofensivo a lógica de detección y una recomendación concreta de hardening.

## Herramientas
nmap, dig, ldapsearch, Impacket, hashcat, Certipy, pypykatz, Burp Suite y herramientas nativas de Windows.

## Write-ups públicos relacionados
Las técnicas se reproducen completas en GOAD y en mis propios labs. Los enlaces se añadirán aquí a medida que se publiquen.
