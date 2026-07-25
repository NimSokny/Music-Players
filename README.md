# Music Player Backend API

Node.js + Express.js backend for Music Player Mobile Application

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **File Upload**: Multer

## Prerequisites

1. **Node.js** (v14 or higher)
   - Download from: https://nodejs.org/
   
2. **MySQL Server** (v8.0 or higher)
   - Download from: https://dev.mysql.com/downloads/mysql/
   - Or use XAMPP/WAMP for Windows

## Installation Steps

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

This will install:
- express - Web framework
- mysql2 - MySQL database driver
- dotenv - Environment variable management
- bcryptjs - Password hashing
- jsonwebtoken - JWT authentication
- cors - Cross-origin resource sharing
- multer - File upload handling
- express-validator - Request validation
- nodemon - Development server (auto-restart)

### 3. Configure Environment Variables

Edit the `.env` file and update:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=music_player_db

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# File Upload Configuration
UPLOAD_DIR=uploads
MAX_FILE_SIZE=10485760
```

**Important**: Change `DB_PASSWORD` to your actual MySQL password.

### 4. Setup MySQL Database

#### Option A: Using MySQL Command Line

```bash
# Login to MySQL
mysql -u root -p

# Run migration files one by one
source database/migrations/01_create_database.sql
source database/migrations/02_create_users_table.sql
source database/migrations/03_create_songs_table.sql
source database/migrations/04_create_playlists_table.sql
source database/migrations/05_create_playlist_songs_table.sql
source database/migrations/06_insert_sample_data.sql

# Exit MySQL
exit
```

#### Option B: Using MySQL Workbench

1. Open MySQL Workbench
2. Connect to your MySQL server
3. Open each SQL file from `database/migrations/` folder
4. Execute each file in order (01 to 06)

#### Option C: Using phpMyAdmin (if using XAMPP/WAMP)

1. Open phpMyAdmin (http://localhost/phpmyadmin)
2. Click on "SQL" tab
3. Copy and execute each migration file content in order

### 5. Create Uploads Directory

```bash
mkdir uploads
mkdir uploads/songs
mkdir uploads/covers
mkdir uploads/avatars
```

### 6. Start Development Server

```bash
npm run dev
```

Or for production:

```bash
npm start
```

### 7. Verify Server is Running

You should see:

```
✅ Database connected successfully
🚀 Server running on port 3000
📝 Environment: development
🌐 API URL: http://localhost:3000
```

### 8. Test API Endpoints

Open your browser or use Postman:

- **Health Check**: http://localhost:3000/health
- **API Info**: http://localhost:3000/

Expected response:

```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Testing with Postman

### 1. Import Postman Collection (Coming in Phase 2)

After completing authentication API, you can test:
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/profile

### 2. Manual Testing

Use Postman or curl to test endpoints:

```bash
# Health check
curl http://localhost:3000/health
```

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js       # MySQL connection pool
│   │   └── config.js         # App configuration
│   ├── controllers/          # Route controllers (coming in Phase 2)
│   ├── middleware/           # Custom middleware (coming in Phase 2)
│   ├── models/               # Database models (coming in Phase 2)
│   ├── routes/               # API routes (coming in Phase 2)
│   ├── services/             # Business logic (coming in Phase 2)
│   ├── uploads/              # Uploaded files directory
│   └── server.js             # Main server file
├── database/
│   └── migrations/           # SQL migration files
├── package.json              # Dependencies
├── .env                      # Environment variables
├── .gitignore               # Git ignore rules
└── README.md                # This file
```

## Database Schema

### Users Table
- id, name, email, password, avatar, created_at, updated_at

### Songs Table
- id, title, artist, album, cover_image, audio_file, duration, created_at, updated_at

### Playlists Table
- id, user_id, name, created_at, updated_at

### Playlist_Songs Table
- id, playlist_id, song_id, added_at

## Troubleshooting

### Database Connection Failed

1. Check MySQL server is running
2. Verify DB_HOST, DB_USER, DB_PASSWORD in .env
3. Ensure database `music_player_db` exists

### Port Already in Use

Change PORT in .env file:

```env
PORT=3001
```

### Permission Denied on Uploads

Ensure uploads directory has write permissions:

```bash
# On Windows: Right-click uploads folder -> Properties -> Security
# On Linux/Mac:
chmod 755 uploads
```

## Next Steps

- **Phase 2**: Authentication API (Register, Login, JWT)
- **Phase 3**: Song Management API
- **Phase 4**: Playlist Management API

## License

ISC
