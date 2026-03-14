# TraceFlow

A developer-focused observability tool that visualizes how API requests travel across microservices. TraceFlow collects distributed tracing data via OpenTelemetry and renders the request journey as an interactive flow diagram, making it easy to identify failures and latency bottlenecks across services.

---

## Overview

In distributed systems, debugging a failed request means searching logs across multiple services manually. TraceFlow eliminates this by collecting OpenTelemetry spans, reconstructing the service call hierarchy, and presenting it as a visual flow — with each service as a node, color-coded by status.

A developer can open TraceFlow, select a trace, and immediately see which service failed, how long each service took, and what error occurred — without touching a single log file.

---
## Screenshots

**Dashboard — Recent Traces**

![Dashboard](docs/screenshots/dashboard.png)

**Trace Detail — Request Flow Diagram**

![Flow Diagram](docs/screenshots/flow-diagram.png)

---
## Features

- Receives distributed trace data via OTLP HTTP endpoint
- Reconstructs parent-child span relationships into a visual service graph
- Interactive flow diagram with green nodes for success and red nodes for failure
- Span detail panel showing error messages, duration, and operation name
- Dashboard with trace list, status, duration, and timestamp
- Failure simulation support for testing error and timeout scenarios
- Dark theme UI designed for developer workflows

---

## Architecture
```
Demo Services (A, B, C)
    OTel Java Agent attached to each service
         |
         | OTLP HTTP (Protobuf)
         v
TraceFlow Backend (Spring Boot :8080)
    CollectorController — receives and parses spans
    TraceService — reconstructs span tree
    PostgreSQL — stores span data
         |
         | REST API
         v
TraceFlow Frontend (React :5173)
    Dashboard — trace list with status and timing
    Flow Diagram — interactive request journey visualization
    Span Detail — per-node error and timing breakdown
```

The OTel Java Agent instruments each demo service automatically at JVM startup — no changes to application code required. Spans are exported via OTLP HTTP directly to TraceFlow's collector endpoint.

---

## Tech Stack

**Backend**
- Java 17, Spring Boot 3.x
- Spring Data JPA, PostgreSQL
- OpenTelemetry Proto (OTLP Protobuf parsing)

**Frontend**
- React 18, Vite
- React Flow (@xyflow/react) — flow diagram rendering
- TanStack Query — data fetching and caching
- Tailwind CSS

**Instrumentation**
- OpenTelemetry Java Agent (zero-code instrumentation)
- OTLP HTTP / Protobuf transport
- W3C TraceContext propagation

---

## Getting Started

### Prerequisites

- Java 17
- Node.js 18+
- PostgreSQL 15+
- Maven 3.8+

### 1. Database Setup

Create a PostgreSQL database:
```sql
CREATE DATABASE traceflow;
```

### 2. Backend Setup
```bash
cd Traceflow-Service
```

Update `src/main/resources/application.yml` with your PostgreSQL credentials:
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/traceflow
    username: your_username
    password: your_password
```

Run the backend:
```bash
mvn spring-boot:run
```

The backend starts on port 8080. The database schema is created automatically on first run.

### 3. Frontend Setup
```bash
cd Traceflow-FE/traceflow-frontend
npm install --legacy-peer-deps
npm run dev
```

The frontend starts on port 5173.

### 4. Demo Services Setup

Download the OpenTelemetry Java Agent:
```
https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest
```

Save the jar to a local path, for example `C:\otel\opentelemetry-javaagent.jar`.

For each demo service, add the following JVM options in your IDE run configuration:
```
-javaagent:C:\otel\opentelemetry-javaagent.jar
-Dotel.service.name=demo-service-a
-Dotel.exporter.otlp.endpoint=http://localhost:8080
-Dotel.exporter.otlp.protocol=http/protobuf
-Dotel.traces.exporter=otlp
-Dotel.metrics.exporter=none
-Dotel.logs.exporter=none
```

Change `otel.service.name` to `demo-service-b` and `demo-service-c` for the other services.

Start services on these ports:
- demo-service-a: 8081
- demo-service-b: 8082
- demo-service-c: 8083

### 5. Generate a Trace
```
GET http://localhost:8081/service-a/process
```

For failure simulation:
```
GET http://localhost:8081/service-a/process?simulate=error
GET http://localhost:8081/service-a/process?simulate=timeout
```

### 6. View in TraceFlow

Open `http://localhost:5173`, sign in with `guest / guest`, and select any trace from the dashboard.

---

## Login

TraceFlow uses frontend-gated authentication for the demo version.

Default credentials: `guest / guest`

Spring Security integration with role-based access is planned for V2.

---

## Roadmap

**V1 — Current**
- OTLP span collection and storage
- Interactive flow diagram
- Span detail panel
- Failure simulation
- Frontend authentication

**V2 — Planned**
- Waterfall / Gantt view for parallel service timing
- Slow service detection with configurable thresholds
- Dashboard filtering by service, status, and date range
- Trace comparison view
- Spring Security with JWT authentication
- Docker Compose for one-command local setup

---

## License

MIT License

Copyright (c) 2026 Akash

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---

## Contributing

Contributions are welcome. Please open an issue before submitting a pull request so the change can be discussed first.
