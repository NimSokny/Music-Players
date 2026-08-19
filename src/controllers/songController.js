const Song = require('../models/Song');
const fs = require('fs');
const path = require('path');

exports.getAllSongs = async (req, res) => {
  try {
    const { search, limit = 50, offset = 0, sort = 'newest', genre } = req.query;
    
    const songs = await Song.findAll({
      search,
      limit: parseInt(limit),
      offset: parseInt(offset),
      sort,
      genre
    });
    const total = await Song.count(search, genre);

    res.json({
      songs,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + parseInt(limit) < total
      }
    });
  } catch (error) {
    console.error('Get songs error:', error);
    res.status(500).json({ error: 'Failed to fetch songs' });
  }
};

exports.getSongById = async (req, res) => {
  try {
    const { id } = req.params;
    const song = await Song.findById(id);

    if (!song) {
      return res.status(404).json({ error: 'Song not found' });
    }

    res.json({ song });
  } catch (error) {
    console.error('Get song error:', error);
    res.status(500).json({ error: 'Failed to fetch song' });
  }
};

exports.uploadSong = async (req, res) => {
  try {
    const { title, artist, album, genre, duration, playlist_id } = req.body;
    const files = req.files;

    if (!title || !artist) {
      return res.status(400).json({ error: 'Title and artist are required' });
    }

    if (!files || !files.audio_file) {
      return res.status(400).json({ error: 'Audio file is required' });
    }

    const audioFile = files.audio_file[0];
    const coverImage = files.cover_image ? files.cover_image[0] : null;

    const song = await Song.create({
      title,
      artist,
      album: album || null,
      genre: genre || null,
      cover_image: coverImage ? `/uploads/covers/${coverImage.filename}` : null,
      audio_file: `/uploads/songs/${audioFile.filename}`,
      duration: duration ? parseInt(duration) : null,
      uploaded_by: req.user.userId
    });

    if (playlist_id) {
      const Playlist = require('../models/Playlist');
      const hasSong = await Playlist.hasSong(playlist_id, song.id);
      if (!hasSong) {
        await Playlist.addSong(playlist_id, song.id);
      }
    }

    res.status(201).json({
      message: 'Song uploaded successfully',
      song
    });
  } catch (error) {
    console.error('Upload song error:', error);
    res.status(500).json({ error: 'Failed to upload song' });
  }
};

exports.updateSong = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, artist, album, genre, duration } = req.body;
    const files = req.files;

    const existingSong = await Song.findById(id);
    if (!existingSong) {
      return res.status(404).json({ error: 'Song not found' });
    }

    const updateData = { title, artist, album, genre, duration };

    if (files) {
      if (files.audio_file) {
        const oldAudioPath = path.join(__dirname, '../../', existingSong.audio_file);
        if (fs.existsSync(oldAudioPath)) {
          fs.unlinkSync(oldAudioPath);
        }
        updateData.audio_file = `/uploads/songs/${files.audio_file[0].filename}`;
      }

      if (files.cover_image) {
        if (existingSong.cover_image) {
          const oldCoverPath = path.join(__dirname, '../../', existingSong.cover_image);
          if (fs.existsSync(oldCoverPath)) {
            fs.unlinkSync(oldCoverPath);
          }
        }
        updateData.cover_image = `/uploads/covers/${files.cover_image[0].filename}`;
      }
    }

    const updatedSong = await Song.update(id, updateData);

    res.json({
      message: 'Song updated successfully',
      song: updatedSong
    });
  } catch (error) {
    console.error('Update song error:', error);
    res.status(500).json({ error: 'Failed to update song' });
  }
};

exports.deleteSong = async (req, res) => {
  try {
    const { id } = req.params;

    const song = await Song.findById(id);
    if (!song) {
      return res.status(404).json({ error: 'Song not found' });
    }

    const audioPath = path.join(__dirname, '../../', song.audio_file);
    if (fs.existsSync(audioPath)) {
      fs.unlinkSync(audioPath);
    }

    if (song.cover_image) {
      const coverPath = path.join(__dirname, '../../', song.cover_image);
      if (fs.existsSync(coverPath)) {
        fs.unlinkSync(coverPath);
      }
    }

    await Song.delete(id);

    res.json({ message: 'Song deleted successfully' });
  } catch (error) {
    console.error('Delete song error:', error);
    res.status(500).json({ error: 'Failed to delete song' });
  }
};

exports.getGenres = async (req, res) => {
  try {
    const genres = await Song.getGenres();
    res.json({ genres });
  } catch (error) {
    console.error('Get genres error:', error);
    res.status(500).json({ error: 'Failed to fetch genres' });
  }
};

exports.getMostPlayed = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const songs = await Song.findMostPlayed(parseInt(limit));
    res.json({ songs });
  } catch (error) {
    console.error('Get most played error:', error);
    res.status(500).json({ error: 'Failed to fetch most played songs' });
  }
};

exports.recordPlay = async (req, res) => {
  try {
    const { id } = req.params;
    const song = await Song.findById(id);
    if (!song) {
      return res.status(404).json({ error: 'Song not found' });
    }
    await Song.incrementPlayCount(id);
    res.json({ message: 'Play recorded' });
  } catch (error) {
    console.error('Record play error:', error);
    res.status(500).json({ error: 'Failed to record play' });
  }
};

exports.getUserSongs = async (req, res) => {
  try {
    const userId = parseInt(req.user.userId);
    const { limit = 50, offset = 0 } = req.query;

    const songs = await Song.findByUser(userId, parseInt(limit), parseInt(offset));
    const total = await Song.countByUser(userId);

    res.json({
      songs,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + parseInt(limit) < total
      }
    });
  } catch (error) {
    console.error('Get user songs error:', error);
    res.status(500).json({ error: 'Failed to fetch user songs' });
  }
};
