const Playlist = require('../models/Playlist');
const fs = require('fs');
const path = require('path');

exports.getUserPlaylists = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { search } = req.query;
    const playlists = await Playlist.findByUserId(userId, search);

    const playlistsWithCount = await Promise.all(
      playlists.map(async (playlist) => {
        const song_count = await Playlist.getSongCount(playlist.id);
        return { ...playlist, song_count };
      })
    );

    res.json({ playlists: playlistsWithCount });
  } catch (error) {
    console.error('Get playlists error:', error);
    res.status(500).json({ error: 'Failed to fetch playlists' });
  }
};

exports.getPlaylistById = async (req, res) => {
  try {
    const { id } = req.params;
    const playlist = await Playlist.findById(id);

    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    if (playlist.user_id !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const songs = await Playlist.getSongs(id);

    res.json({
      playlist: {
        ...playlist,
        songs
      }
    });
  } catch (error) {
    console.error('Get playlist error:', error);
    res.status(500).json({ error: 'Failed to fetch playlist' });
  }
};

exports.createPlaylist = async (req, res) => {
  try {
    const { name, description } = req.body;
    const userId = req.user.userId;

    if (!name) {
      return res.status(400).json({ error: 'Playlist name is required' });
    }

    const files = req.files;
    let coverImagePath = null;
    if (files && files.cover_image) {
      coverImagePath = `/uploads/covers/${files.cover_image[0].filename}`;
    }

    const playlist = await Playlist.create({
      user_id: userId,
      name,
      description: description || null,
      cover_image: coverImagePath
    });

    res.status(201).json({
      message: 'Playlist created successfully',
      playlist: { ...playlist, song_count: 0 }
    });
  } catch (error) {
    console.error('Create playlist error:', error);
    res.status(500).json({ error: 'Failed to create playlist' });
  }
};

exports.updatePlaylist = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const existingPlaylist = await Playlist.findById(id);
    if (!existingPlaylist) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    if (existingPlaylist.user_id !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!name) {
      return res.status(400).json({ error: 'Playlist name is required' });
    }

    const updateData = { name, description: description !== undefined ? description : existingPlaylist.description };

    const files = req.files;
    if (files && files.cover_image) {
      if (existingPlaylist.cover_image) {
        const oldCoverPath = path.join(__dirname, '../../', existingPlaylist.cover_image);
        if (fs.existsSync(oldCoverPath)) {
          fs.unlinkSync(oldCoverPath);
        }
      }
      updateData.cover_image = `/uploads/covers/${files.cover_image[0].filename}`;
    }

    const updatedPlaylist = await Playlist.update(id, updateData);

    res.json({
      message: 'Playlist updated successfully',
      playlist: updatedPlaylist
    });
  } catch (error) {
    console.error('Update playlist error:', error);
    res.status(500).json({ error: 'Failed to update playlist' });
  }
};

exports.deletePlaylist = async (req, res) => {
  try {
    const { id } = req.params;

    const existingPlaylist = await Playlist.findById(id);
    if (!existingPlaylist) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    if (existingPlaylist.user_id !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (existingPlaylist.cover_image) {
      const coverPath = path.join(__dirname, '../../', existingPlaylist.cover_image);
      if (fs.existsSync(coverPath)) {
        fs.unlinkSync(coverPath);
      }
    }

    await Playlist.delete(id);

    res.json({ message: 'Playlist deleted successfully' });
  } catch (error) {
    console.error('Delete playlist error:', error);
    res.status(500).json({ error: 'Failed to delete playlist' });
  }
};

exports.addSongToPlaylist = async (req, res) => {
  try {
    const { id } = req.params;
    const { song_id } = req.body;

    if (!song_id) {
      return res.status(400).json({ error: 'Song ID is required' });
    }

    const playlist = await Playlist.findById(id);
    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    if (playlist.user_id !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const alreadyInPlaylist = await Playlist.hasSong(id, song_id);
    if (alreadyInPlaylist) {
      return res.status(400).json({ error: 'Song already in playlist' });
    }

    await Playlist.addSong(id, song_id);

    res.json({ message: 'Song added to playlist successfully' });
  } catch (error) {
    console.error('Add song to playlist error:', error);
    res.status(500).json({ error: 'Failed to add song to playlist' });
  }
};

exports.addSongsToPlaylist = async (req, res) => {
  try {
    const { id } = req.params;
    const { song_ids } = req.body;

    if (!Array.isArray(song_ids) || song_ids.length === 0) {
      return res.status(400).json({ error: 'song_ids array is required' });
    }

    const playlist = await Playlist.findById(id);
    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    if (playlist.user_id !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const result = await Playlist.addSongs(id, song_ids);
    const addedCount = result.affectedRows || 0;

    res.json({
      message: `Added ${addedCount} song${addedCount === 1 ? '' : 's'} to playlist`,
      added_count: addedCount
    });
  } catch (error) {
    console.error('Bulk add songs to playlist error:', error);
    res.status(500).json({ error: 'Failed to add songs to playlist' });
  }
};

exports.removeSongFromPlaylist = async (req, res) => {
  try {
    const { id, song_id } = req.params;

    const playlist = await Playlist.findById(id);
    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    if (playlist.user_id !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const removed = await Playlist.removeSong(id, song_id);
    if (!removed) {
      return res.status(404).json({ error: 'Song not found in playlist' });
    }

    res.json({ message: 'Song removed from playlist successfully' });
  } catch (error) {
    console.error('Remove song from playlist error:', error);
    res.status(500).json({ error: 'Failed to remove song from playlist' });
  }
};
