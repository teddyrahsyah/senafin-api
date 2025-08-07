# SenaFin API - JWT Authentication

A robust Express.js API with JWT authentication built using TypeScript, Prisma ORM, and PostgreSQL. This project follows clean architecture principles and includes comprehensive error handling, request validation, and security features.

## 🚀 Features

- **JWT Authentication** with access and refresh tokens
- **TypeScript** for type safety and better development experience
- **Prisma ORM** for database operations with PostgreSQL
- **Zod** for request validation
- **AutoMapper** for entity-to-DTO mapping
- **Clean Architecture** with modular structure
- **Comprehensive Error Handling** with custom error classes
- **Security Features** including rate limiting, CORS, and Helmet
- **Comprehensive Logging** with Winston logger and request tracking
- **Docker** support for PostgreSQL database

## 📁 Project Structure

```
src/
├── modules/
│   └── authentication/
│       ├── auth.controller.ts    # HTTP request handlers
│       ├── auth.service.ts       # Business logic
│       ├── auth.repository.ts    # Database operations
│       ├── auth.dto.ts          # Data Transfer Objects
│       ├── auth.schema.ts       # Zod validation schemas
│       └── auth.routes.ts       # Express routes
├── shared/
│   ├── errors/
│   │   └── AppError.ts          # Custom error classes
│   ├── middleware/
│   │   ├── auth.ts              # JWT authentication middleware
│   │   ├── errorHandler.ts      # Global error handler
│   │   ├── requestLogger.ts     # Request logging middleware
│   │   └── validation.ts        # Request validation middleware
│   ├── types/
│   │   └── index.ts             # Shared TypeScript types
│   └── utils/
│       ├── jwt.ts               # JWT utility functions
│       ├── autoMapper.ts        # Entity mapping utilities
│       ├── logger.ts            # Winston logger configuration
│       └── logViewer.ts         # Log viewing utilities
├── database/
│   ├── connection.ts            # Prisma client setup
│   └── seed.ts                  # Database seeding
├── app.ts                       # Express application setup
├── server.ts                    # Server startup and configuration
└── index.ts                     # Application entry point
```

## 🛠️ Prerequisites

- Node.js (v16 or higher)
- Docker and Docker Compose
- npm or yarn

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd senafin-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   # Database
   DATABASE_URL="postgresql://senafin_user:senafin_password@localhost:5432/senafin_db?schema=public"
   
   # JWT
   JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
   JWT_EXPIRES_IN="24h"
   JWT_REFRESH_SECRET="your-super-secret-refresh-jwt-key-change-this-in-production"
   JWT_REFRESH_EXPIRES_IN="7d"
   
   # Server
   PORT=3000
   NODE_ENV=development
   ```

4. **Start PostgreSQL database**
   ```bash
   docker-compose up -d
   ```

5. **Generate Prisma client**
   ```bash
   npm run db:generate
   ```

6. **Run database migrations**
   ```bash
   npm run db:migrate
   ```

7. **Seed the database**
   ```bash
   npm run db:seed
   ```

8. **Start the development server**
   ```bash
   npm run dev
   ```

## 🚀 Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build the project for production
- `npm run start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed the database with initial data

## 🧪 Testing

### Running Tests

The project includes comprehensive unit and integration tests using Jest and Supertest.

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run tests for CI
npm run test:ci
```

### Test Structure

```
src/
├── __tests__/
│   ├── setup.ts                    # Jest setup configuration
│   ├── basic.test.ts               # Basic functionality tests
│   ├── utils/
│   │   └── simple.test.ts          # Utility function tests
│   └── integration/
│       └── auth.integration.test.ts # API integration tests
├── modules/authentication/__tests__/
│   ├── auth.controller.test.ts     # Controller unit tests
│   └── auth.service.test.ts        # Service unit tests
└── shared/
    ├── middleware/__tests__/
    │   └── auth.middleware.test.ts # Middleware unit tests
    └── utils/__tests__/
        ├── jwt.test.ts             # JWT utility tests
        └── autoMapper.test.ts      # AutoMapper utility tests
```

### Test Coverage

The test suite covers:
- ✅ **Unit Tests**: Individual functions and classes
- ✅ **Integration Tests**: API endpoints and database operations
- ✅ **Middleware Tests**: Authentication and validation middleware
- ✅ **Utility Tests**: JWT, AutoMapper, and other utilities
- ✅ **Error Handling**: Custom error classes and error responses

### Test Environment

Tests use a separate test database and environment variables:
- Test database: `senafin_test`
- Test JWT secrets
- Mocked external dependencies
- Isolated test data

## 🔐 API Endpoints

### Authentication Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/auth/refresh-token` | Refresh access token | No |
| GET | `/api/auth/profile` | Get user profile | Yes |
| PUT | `/api/auth/change-password` | Change password | Yes |
| PUT | `/api/auth/profile` | Update profile | Yes |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |

## 📝 API Usage Examples

### Register a new user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Get profile (with authentication)
```bash
curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Refresh token
```bash
curl -X POST http://localhost:3000/api/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

## 🔒 Security Features

- **JWT Authentication** with access and refresh tokens
- **Password Hashing** using bcrypt with salt rounds
- **Rate Limiting** to prevent abuse
- **CORS** configuration for cross-origin requests
- **Helmet** for security headers
- **Request Validation** using Zod schemas
- **Input Sanitization** and validation

## 📝 Logging System

The application includes a comprehensive logging system using Winston:

### Log Levels
- **error**: Application errors and exceptions
- **warn**: Warning messages (4xx status codes)
- **info**: General information and successful operations
- **http**: HTTP request/response logging
- **debug**: Detailed debugging information (development only)

### Log Files
- `logs/combined.log`: All application logs
- `logs/error.log`: Error logs only

### Request Logging
Every HTTP request is logged with:
- Request method and URL
- Client IP address
- Response status code
- Response time
- Request/response headers and body (development mode)

### Usage Examples
```typescript
import logger from '@/shared/utils/logger';

logger.info('Application started');
logger.error('Database connection failed', error);
logger.warn('Rate limit exceeded');
logger.debug('Request details', { headers, body });
```

## 🏗️ Architecture

This project follows clean architecture principles:

- **Controllers**: Handle HTTP requests and responses
- **Services**: Contain business logic
- **Repositories**: Handle data access and database operations
- **DTOs**: Define data transfer objects for API contracts
- **Middleware**: Handle cross-cutting concerns like authentication and validation

## 🧪 Testing

The project includes comprehensive error handling and validation:

- Custom error classes for different scenarios
- Global error handler middleware
- Request validation using Zod
- Prisma error handling
- JWT token validation

## 🐳 Docker

The project includes Docker Compose configuration for PostgreSQL:

```bash
# Start database
docker-compose up -d

# Stop database
docker-compose down

# View logs
docker-compose logs postgres
```

## 📊 Database

The project uses PostgreSQL with Prisma ORM. The database schema includes:

- **User** model with authentication fields
- **Role** enum for user permissions
- **Timestamps** for audit trails

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | - |
| `JWT_SECRET` | JWT signing secret | - |
| `JWT_EXPIRES_IN` | Access token expiration | `24h` |
| `JWT_REFRESH_SECRET` | Refresh token secret | - |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiration | `7d` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository. 