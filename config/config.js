const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, '../.env') });

module.exports = {
    // Server configuration
    env: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 3000,
    
    // Database configuration
    mongoose: {
        url: process.env.MONGODB_URI || 'mongodb://localhost:27017/blog_app',
        options: {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            useCreateIndex: true,
            useFindAndModify: false
        }
    },
    
    // JWT configuration
    jwt: {
        secret: process.env.JWT_SECRET || 'your-secret-key',
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        cookieExpires: process.env.JWT_COOKIE_EXPIRES || 7
    },
    
    // File upload configuration
    fileUpload: {
        maxFileSize: process.env.MAX_FILE_UPLOAD * 1024 * 1024 || 10485760, // 10MB default
        fileUploadPath: process.env.FILE_UPLOAD_PATH || './public/uploads',
        allowedFileTypes: ['image/jpeg', 'image/png', 'image/gif']
    },
    
    // Email configuration (for future use)
    email: {
        smtp: {
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            auth: {
                user: process.env.SMTP_EMAIL,
                pass: process.env.SMTP_PASSWORD
            }
        },
        from: {
            email: process.env.FROM_EMAIL,
            name: process.env.FROM_NAME
        }
    },
    
    // CORS configuration
    cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:3000',
        credentials: true
    }
};
