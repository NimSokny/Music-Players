const multer = require('multer');
const path = require('path');
const fs = require('fs');

const createUploadDirs = () => {
  const dirs = ['uploads', 'uploads/songs', 'uploads/covers', 'uploads/avatars'];
  dirs.forEach(dir => {
    const fullPath = path.join(__dirname, '../../', dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  });
};

createUploadDirs();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'audio_file') {
      cb(null, 'uploads/songs/');
    } else if (file.fieldname === 'cover_image') {
      cb(null, 'uploads/covers/');
    } else if (file.fieldname === 'avatar') {
      cb(null, 'uploads/avatars/');
    } else {
      cb(null, 'uploads/');
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'audio_file') {
    const allowedExts = ['.mp3', '.wav', '.ogg', '.flac'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only MP3, WAV, OGG, and FLAC files are allowed.'), false);
    }
  } else if (file.fieldname === 'cover_image' || file.fieldname === 'avatar') {
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.'), false);
    }
  } else {
    cb(new Error('Unexpected field name'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024
  }
});

const uploadSong = upload.fields([
  { name: 'audio_file', maxCount: 1 },
  { name: 'cover_image', maxCount: 1 }
]);

const uploadPlaylistCover = upload.fields([
  { name: 'cover_image', maxCount: 1 }
]);

const uploadAvatar = upload.single('avatar');

module.exports = { uploadSong, uploadAvatar, uploadPlaylistCover };
