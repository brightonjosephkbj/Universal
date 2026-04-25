# Universal Downloader - Project TODO

## Phase 1: Core Infrastructure
- [ ] Set up backend API with Express and tRPC
- [ ] Configure database schema for downloads, library, playlists, users
- [ ] Set up S3 storage for file uploads
- [ ] Implement user authentication (OAuth)
- [ ] Create API endpoints for download management
- [ ] Set up background download service

## Phase 2: Mobile App - Navigation & Layouts
- [ ] Create tab navigation structure (Home, Search, Library, Tools, Settings)
- [ ] Build ScreenContainer components for all screens
- [ ] Implement SafeArea handling
- [ ] Create theme configuration (colors, typography)
- [ ] Set up icon mapping for tab bar

## Phase 3: Home Screen (Downloads Management)
- [ ] Display active downloads list
- [ ] Show download progress with percentage
- [ ] Display download speed and ETA
- [ ] Implement pause/resume functionality
- [ ] Implement cancel download functionality
- [ ] Show completed downloads section
- [ ] Add "Add Download" quick action button
- [ ] Implement swipe-to-delete gesture

## Phase 4: Search & Add Download Screen
- [ ] Create URL input field
- [ ] Implement platform selector (YouTube, TikTok, Instagram, etc.)
- [ ] Add quality selector (144p-4K for video, 64-320kbps for audio)
- [ ] Add format selector (MP3, MP4, AAC, FLAC, etc.)
- [ ] Implement clipboard URL detection
- [ ] Add to queue functionality
- [ ] Show download history suggestions
- [ ] Validate URLs before adding to queue

## Phase 5: Library Screen
- [ ] Display downloaded media in grid/list view
- [ ] Implement view toggle (grid/list)
- [ ] Add filtering by type (Videos, Audio, Podcasts, etc.)
- [ ] Add filtering by source (YouTube, TikTok, etc.)
- [ ] Implement search functionality
- [ ] Show storage usage indicator
- [ ] Add sort options (date, size, name, source)
- [ ] Implement long-press context menu (delete, share, move, rename)
- [ ] Batch selection and operations

## Phase 6: Player Screen (Audio/Video)
- [ ] Build video player component
- [ ] Build audio player component
- [ ] Implement playback controls (play, pause, seek, skip)
- [ ] Add volume control
- [ ] Add playback speed adjustment
- [ ] Implement loop/shuffle toggle
- [ ] Add equalizer for audio
- [ ] Display lyrics (if available)
- [ ] Implement subtitle selector
- [ ] Add Picture-in-Picture mode for video
- [ ] Implement playlist view in player

## Phase 7: Conversion & Tools Screen
- [ ] Create tool selector interface
- [ ] Implement Video to Audio conversion
- [ ] Implement Trim/Clip functionality
- [ ] Implement Merge files functionality
- [ ] Implement Background Removal tool
- [ ] Add file input/selection
- [ ] Show conversion progress
- [ ] Save converted files to library
- [ ] Add preview functionality

## Phase 8: Playlist Management
- [ ] Create playlist creation screen
- [ ] Display list of playlists
- [ ] Implement add tracks to playlist
- [ ] Implement remove tracks from playlist
- [ ] Implement delete playlist
- [ ] Implement rename playlist
- [ ] Implement reorder playlists
- [ ] Show playlist details (count, duration, created date)
- [ ] Search playlists functionality

## Phase 9: Settings Screen
- [ ] Build account section (login/logout)
- [ ] Implement download settings (save location, default quality, max simultaneous)
- [ ] Implement bandwidth limiting
- [ ] Add theme selector (Light/Dark/Auto)
- [ ] Add language selector
- [ ] Implement notification settings
- [ ] Add storage management (clear cache, view usage)
- [ ] Implement parental controls
- [ ] Add privacy options
- [ ] Implement cloud sync (Google Drive, Dropbox, OneDrive)
- [ ] Add About & Help section

## Phase 10: Backend API Development
- [ ] Create /api/downloads endpoints (list, create, update, delete, pause, resume)
- [ ] Create /api/library endpoints (list, search, filter, delete)
- [ ] Create /api/playlists endpoints (CRUD operations)
- [ ] Create /api/conversion endpoints (convert, get status)
- [ ] Create /api/search endpoints (search platforms)
- [ ] Create /api/user endpoints (profile, settings)
- [ ] Implement download queue management
- [ ] Implement file conversion service
- [ ] Implement background download service
- [ ] Add error handling and validation

## Phase 11: Advanced Features
- [ ] Implement batch downloads
- [ ] Implement background downloads
- [ ] Implement download scheduling
- [ ] Implement auto-retry for failed downloads
- [ ] Implement duplicate detection
- [ ] Implement AI recommendations
- [ ] Implement social sharing
- [ ] Implement cloud sync
- [ ] Implement push notifications
- [ ] Implement analytics

## Phase 12: Testing & Optimization
- [ ] Write unit tests for backend API
- [ ] Write integration tests for mobile app
- [ ] Test all download platforms
- [ ] Test conversion tools
- [ ] Test player functionality
- [ ] Optimize app performance
- [ ] Test on iOS and Android
- [ ] Test offline mode
- [ ] Test background downloads
- [ ] Security audit

## Phase 13: GitHub Repository Setup
- [ ] Create backend repository (Universal-server)
- [ ] Push backend code to GitHub
- [ ] Create mobile app repository (Universal)
- [ ] Push mobile app code to GitHub
- [ ] Add README files
- [ ] Add documentation
- [ ] Set up CI/CD pipelines
- [ ] Configure branch protection rules

## Phase 14: Final Delivery
- [ ] Create app logo and branding assets
- [ ] Update app.config.ts with branding
- [ ] Generate APK for testing
- [ ] Final testing and bug fixes
- [ ] Create checkpoint for deployment
- [ ] Verify both repositories are working
- [ ] Document setup instructions
