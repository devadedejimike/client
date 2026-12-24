# Secure File Transfer System

A full-stack secure file transfer system for an academic final-year project. Files are encrypted with **AES-256-CBC**, integrity is verified with **SHA-256**, and every transfer is recorded on a **private proof-of-work blockchain** - no Ethereum, no IPFS, no third-party crypto libraries (Node.js `crypto` only).

## Architecture

```
/
├── server/        Node.js + Express + TypeScript + MongoDB (backend)
└── src/           React 19 + Vite + TypeScript + Tailwind (frontend)
```

### Backend (`server/`)
- **Express + TypeScript** REST API with clean architecture: `config / controllers / middleware / models / routes / services / utils / types / lib`
- **MongoDB + Mongoose** - 5 collections: `Users`, `Files`, `BlockchainTransactions`, `AuditLogs`, `DownloadHistory`
- **JWT auth** + **bcrypt** password hashing + role-based authorization (admin / user)
- **Multer** file upload → **AES-256-CBC** encryption at rest → **SHA-256** hash
- **Private blockchain** - proof-of-work (difficulty 2), chained hashes, validate-chain endpoint
- **Helmet, CORS, cookie-parser, express-validator, morgan**, central error handler, audit middleware

### Frontend (`src/`)
- **React 19 + TypeScript + Vite + Tailwind**
- **React Router** guards (auth + role), **Axios** API client with JWT interceptor
- **React Hook Form + Zod** validation, **Lucide React** icons
- Pages: Login · Admin (Dashboard, Users, Files, Blockchain, Audit Logs, Downloads, Reports) · User (Dashboard, Upload, Sent, Received, Profile)

## File transfer workflow
1. User logs in → uploads a file → selects a recipient → optional description
2. Backend validates the file, encrypts it (AES-256), computes SHA-256, stores the ciphertext
3. A blockchain block is mined and persisted (block #, prev hash, current hash, file hash, sender, recipient, timestamp, nonce)
4. An audit log entry is written
5. Recipient logs in → downloads → backend re-hashes with SHA-256 → compares to stored hash
6. Match → decrypt and serve. Mismatch → `File Integrity Verification Failed` (422) + audit event
7. Download history + audit log recorded

## Prerequisites
- Node.js 18+
- MongoDB 4.4+ running locally (or a MongoDB Atlas URI)

## Running locally

### 1. Backend
```bash
cd server
cp .env.example .env          # then edit values (JWT_SECRET, AES_ENCRYPTION_KEY, MONGODB_URI)
npm install
npm run dev                   # starts on http://localhost:5000
```

On first run the server seeds a default admin and demo user:
- **Admin:** `admin@securetransfer.local` / `Admin@12345`
- **User:** `user@securetransfer.local` / `User@12345`

### 2. Frontend
```bash
npm install
npm run dev                   # starts on http://localhost:5173
```

The frontend expects the API at `VITE_API_URL` (default `http://localhost:5000/api`).

## Environment variables

### `server/.env`
| Variable | Description |
|---|---|
| `PORT` | Backend port (default 5000) |
| `NODE_ENV` | `development` / `production` |
| `CLIENT_ORIGIN` | Frontend origin for CORS |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `1d`) |
| `AES_ENCRYPTION_KEY` | 32-byte key as 64 hex chars for AES-256 |
| `MAX_FILE_SIZE_MB` | Upload size limit (default 20) |

Generate a secure AES key:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### `.env` (frontend)
| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |

## API overview
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/login` | - | Login, returns JWT |
| GET | `/api/auth/me` | user/admin | Current user |
| PATCH | `/api/auth/me` | user/admin | Update own profile |
| POST | `/api/users` | admin | Create user |
| GET | `/api/users` | admin | List users |
| GET | `/api/users/recipients` | user/admin | List active users (excludes self) |
| PATCH/DELETE | `/api/users/:id` | admin | Update / delete user |
| POST | `/api/files/upload` | user/admin | Encrypt + transfer a file |
| GET | `/api/files/sent` | user/admin | Files I sent |
| GET | `/api/files/received` | user/admin | Files I received |
| GET | `/api/files/all` | admin | All files |
| GET | `/api/files/:id/download` | user/admin | Verify integrity + download |
| DELETE | `/api/files/:id` | user/admin | Delete file |
| GET | `/api/blockchain` | user/admin | Paginated blockchain history |
| GET | `/api/blockchain/validate` | user/admin | Validate the full chain |
| GET | `/api/reports/stats` | admin | Dashboard statistics |
| GET | `/api/reports/activity` | admin | Activity trend |
| GET | `/api/reports/top-users` | admin | Top users |
| GET | `/api/admin/audit-logs` | admin | Audit logs (paginated) |
| GET | `/api/admin/download-history` | admin | Download history (paginated) |

## Cryptography notes
- **AES-256-CBC** with a random 16-byte IV per file; IV stored alongside the record, ciphertext stored on disk as `<id>.enc`
- **SHA-256** of the plaintext is computed at upload and re-computed at download to detect tampering
- **Blockchain**: each block hash = `SHA256(blockNumber|prevHash|fileHash|sender|recipient|timestamp|status:nonce)`, mined until the hash starts with `00` (difficulty 2). `validateBlockchain()` re-walks the chain and checks every link.

## Scripts
| Location | Command | Description |
|---|---|---|
| root | `npm run dev` | Start frontend dev server |
| root | `npm run build` | Production build |
| root | `npm run typecheck` | Type-check frontend |
| server | `npm run dev` | Start backend with live reload (tsx) |
| server | `npm run build` | Compile backend to `dist/` |
| server | `npm run typecheck` | Type-check backend |
