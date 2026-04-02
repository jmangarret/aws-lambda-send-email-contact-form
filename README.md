# 🚀 Serverless Send Email Contact Form Architecture (AWS + GitHub Actions)

Este repositorio contiene la infraestructura y el código para un sistema de contacto automatizado, diseñado bajo el paradigma **Zero-Cost** utilizando el **AWS Free Tier** y **GitHub Actions**.

## 🏗️ Arquitectura del Sistema
El flujo de datos sigue un modelo de eventos desacoplado y seguro:
1. **Frontend (GitHub Pages):** Envía un `POST` JSON validado.
2. **API Gateway:** Actúa como proxy gestionando **CORS** y **Throttling**.
3. **AWS Lambda (Node.js 24 + TS):** Procesa la lógica, valida el origen y formatea el mensaje.
4. **AWS SES:** Realiza el envío del correo electrónico a la bandeja de entrada verificada.

---

## 💰 Estrategia "Zero-Cost" (AWS Free Tier - 2026)
Esta aplicación está optimizada para operar **completamente gratis** dentro de los límites de la capa gratuita de AWS:

| Servicio | Límite Free Tier (Mensual) | Uso Estimado |
| :--- | :--- | :--- |
| **AWS Lambda** | **1 Millón** de peticiones | < 0.1% del límite |
| **API Gateway** | **1 Millón** de llamadas (HTTP API) | < 0.1% del límite |
| **Amazon S3** | **5 GB** de almacenamiento | < 1 MB (Solo artefactos .zip) |
| **AWS SES** | **3,000** mensajes (primeros 12 meses) | < 100 correos/mes |
| **GitHub Actions** | **2,000** minutos de cómputo | ~15 min/mes |

> **Nota de Seguridad:** Se ha implementado un **Usage Plan** en API Gateway con una cuota de **50 peticiones/día** para prevenir cargos inesperados por ataques de denegación de servicio (DoS) o bots.

---

## 🛠️ Configuración del Entorno

### 1. Requisitos Previos
* **AWS CLI v2** instalado y configurado (`aws configure`).
* **Node.js 24.x** y **npm**.
* Identidad verificada en **AWS SES** (Correo personal verificado en la región `us-east-2`).

### 2. Secretos y Variables en GitHub
Configurar en `Settings > Secrets and variables > Actions`:

**Repository Secrets (Sensitive):**
* `AWS_ACCESS_KEY_ID`: ID del usuario IAM con permisos restringidos.
* `AWS_SECRET_ACCESS_KEY`: Clave secreta del usuario IAM.

**Variables (Configuration):**
* `AWS_REGION`: `us-east-2` (Ohio).
* `S3_BUCKET_NAME`: Nombre del bucket para despliegue (ej. `deploy-lambda-mangarret-01`).
* `LAMBDA_NAME`: Nombre de la función en la consola de AWS.

---

## 📦 Estructura del Proyecto
```text
.
├── .github/workflows/deploy.yml  # Pipeline de CI/CD (GitHub Actions)
├── src/
│   └── index.ts                 # Lógica de la Lambda en TypeScript
├── dist/                        # Código transpilado (Generado en el build)
├── package.json                 # Dependencias y scripts ESM
└── tsconfig.json                # Configuración de TS para Node 24
```

---
## 🚀 Pipeline de Despliegue (CI/CD)

El archivo `.github/workflows/deploy.yml` automatiza el ciclo de vida del software en cada `push` a la rama principal:

1. **Lint & Build:** Transpila el código de TypeScript a JavaScript ESM compatible con Node 24.
2. **Package:** Comprime el directorio `./dist` en un archivo `function.zip` para su transporte.
3. **Artifact Storage:** Sube el paquete a **Amazon S3** (manteniendo el historial mediante versionamiento activo).
4. **Lambda Update:** Actualiza el código de la función en AWS apuntando al nuevo objeto almacenado en S3.

```bash
# Comandos para desplegar cambios automáticamente:
git add .
git commit -m "feat: implementacion de seguridad y throttling"
git push origin main
```

---

## 🔒 Seguridad e Integridad (Senior Level)

Para este proyecto se han aplicado criterios de seguridad de nivel empresarial:

* **Hardened CORS:** Validación programática del header `Origin` directamente en la lógica de la Lambda para mitigar el bypass de herramientas que no son navegadores (como Postman o cURL).
* **Principio de Menor Privilegio (PoLP):** El usuario de IAM utilizado por GitHub Actions está limitado estrictamente a las políticas de acceso para Lambda y S3.
* **Protección de Identidad:** Restricción del campo `Source` en SES únicamente a identidades verificadas, evitando el riesgo de bloqueo de cuenta por sospecha de suplantación (spoofing).
* **Encryption:** Todos los artefactos de despliegue en S3 están cifrados en reposo mediante **SSE-S3** (AES-256).

---

## 💡 Comandos de Diagnóstico

Utiliza estos comandos en tu terminal local para verificar el estado de tu entorno:

* **Verificar credenciales cargadas:** `aws configure list`
* **Probar compilación de TypeScript:** `npm run build`
* **Verificar región activa en el CLI:** `aws configure get region`

---
## 🔄 Resumen del Flujo: ¿Qué pasa al hacer `git push main`?

Cuando ejecutas el comando de subida, se dispara una reacción en cadena automatizada (.github/workflows/deploy.yml)
1. **GitHub Actions Trigger:** GitHub detecta el evento `push` y reserva una máquina virtual con Ubuntu.
2. **Entorno de Compilación:** Se instala Node.js 24, se descargan las dependencias de `npm` y el compilador de TypeScript transforma tu código `.ts` en archivos `.mjs` dentro de `/dist`.
3. **Empaquetado:** La máquina de GitHub crea un contenedor `.zip`. Este es el "artefacto" que AWS necesita.
4. **Autenticación AWS:** GitHub utiliza tus `Secrets` para firmar una petición segura hacia AWS usando el protocolo IAM.
5. **Transporte a S3:** El archivo `.zip` viaja al Bucket de S3. S3 detecta el nuevo archivo, le asigna una versión única y lo cifra con AES-256.
6. **Actualización de Lambda:** GitHub envía una señal a la función Lambda diciendo: *"Tu nuevo cerebro está en S3"*. La Lambda se reinicia internamente apuntando al nuevo código.
7. **Despliegue Final:** En menos de 30 segundos, tu API Gateway ya está redirigiendo el tráfico hacia la nueva versión de la lógica, sin tiempo de caída (Zero Downtime).



---
*Fin de la documentación técnica.*