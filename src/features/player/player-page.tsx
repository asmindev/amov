import { cn } from "@/core/utils"
import { getTmdbImageUrl } from "@/domain/helpers/tmdb-image"
import type { MediaType } from "@/domain/types/media.types"
import { PlayerControlsBar } from "./components/player-controls-bar"
import { PlayerPauseOverlay } from "./components/player-pause-overlay"
import { PlayerSeekOverlay } from "./components/player-seek-overlay"
import { PlayerStatusOverlay } from "./components/player-status-overlay"
import { PlayerTopBar } from "./components/player-top-bar"
import { SubtitleLayer } from "./components/subtitle-layer"
import { usePlayerController } from "./hooks/use-player-controller"

interface PlayerPageProps {
  mediaType: MediaType
  id: string
  season?: number
  episode?: number
}

export function PlayerPage({ mediaType, id, season, episode }: PlayerPageProps) {
  const {
    videoRef,
    containerRef,
    timelineRef,
    detail,
    title,
    logoUrl,
    year,
    rating,
    maturity,
    genres,
    overview,
    providers,
    providerIdx,
    activeProvider,
    sources,
    sourcesLoading,
    activeSource,
    qualityIdx,
    subtitles,
    selectedSubUrl,
    isFetchingExternalSubs,
    fetchExternalSubtitles,
    activeCues,
    subSize,
    subBg,
    subFont,
    subLineHeight,
    subOffset,
    subMargin,
    subBold,
    audioTracks,
    selectedAudio,
    seasons,
    drawerSeason,
    episodes,
    episodesLoading,
    currentEpisodeTitle,
    nextEpisodeNumber,
    playing,
    buffering,
    currentTime,
    duration,
    bufferedPct,
    progressPct,
    volume,
    muted,
    playbackRate,
    isFullscreen,
    uiVisible,
    hoverTime,
    hoverX,
    openMenu,
    streamError,
    seekFeedback,
    setPlaying,
    setBuffering,
    setCurrentTime,
    setDuration,
    setBufferedPct,
    setHoverTime,
    setOpenMenu,
    setDrawerSeason,
    setSelectedSubUrl,
    setSubOffset,
    setSubSize,
    setSubBg,
    setSubBold,
    resetSubtitleStyle,
    showUiTemporarily,
    togglePlay,
    seekBy,
    toggleMute,
    changeVolume,
    changePlaybackRate,
    toggleFullscreen,
    handleTimelineSeek,
    handleTimelineHover,
    goBackToDetail,
    selectEpisode,
    selectProvider,
    selectQuality,
    selectAudioTrack,
    retryStream,
  } = usePlayerController({ mediaType, id, season, episode })

  return (
    <div
      ref={containerRef}
      onMouseMove={showUiTemporarily}
      className={cn(
        "relative h-screen w-screen overflow-hidden bg-black select-none",
        !uiVisible && playing && !openMenu ? "cursor-none" : "cursor-default"
      )}
    >
      <video
        ref={videoRef}
        poster={getTmdbImageUrl(detail?.backdrop_path, "w1280") ?? undefined}
        playsInline
        onClick={() => {
          setOpenMenu(null)
          togglePlay()
          showUiTemporarily()
        }}
        onDoubleClick={toggleFullscreen}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onWaiting={() => setBuffering(true)}
        onPlaying={() => setBuffering(false)}
        onTimeUpdate={(e) => {
          const v = e.currentTarget
          setCurrentTime(v.currentTime)
          if (v.buffered.length > 0 && v.duration > 0) {
            setBufferedPct(
              Math.min(
                100,
                (v.buffered.end(v.buffered.length - 1) / v.duration) * 100
              )
            )
          }
        }}
        onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
        className="h-full w-full object-contain"
      />

      <SubtitleLayer
        cues={activeCues}
        uiVisible={uiVisible}
        subMargin={subMargin}
        subFont={subFont}
        subSize={subSize}
        subLineHeight={subLineHeight}
        subBg={subBg}
        subBold={subBold}
      />

      <PlayerStatusOverlay
        sourcesLoading={sourcesLoading}
        buffering={buffering}
        activeProvider={activeProvider}
        streamError={streamError}
        onRetry={retryStream}
        onBack={goBackToDetail}
      />

      <PlayerSeekOverlay seekFeedback={seekFeedback} />

      <PlayerPauseOverlay
        visible={Boolean(
          !playing &&
            !buffering &&
            !sourcesLoading &&
            !streamError &&
            !openMenu &&
            detail
        )}
        title={title}
        logoUrl={logoUrl}
        overview={overview}
        year={year}
        rating={rating}
        maturity={maturity}
        quality={activeSource?.quality}
        provider={activeProvider}
        genres={genres}
        mediaType={mediaType}
        season={season}
        episode={episode}
        episodeTitle={currentEpisodeTitle}
      />

      <PlayerTopBar
        visible={uiVisible}
        title={title}
        providers={providers}
        providerIdx={providerIdx}
        activeProvider={activeProvider}
        sourcesCount={sources.length}
        openMenu={openMenu}
        onBack={goBackToDetail}
        onToggleProviderMenu={() =>
          setOpenMenu((m) => (m === "provider" ? null : "provider"))
        }
        onSelectProvider={selectProvider}
      />

      <PlayerControlsBar
        visible={uiVisible}
        openMenu={openMenu}
        seekFeedback={seekFeedback}
        timelineRef={timelineRef}
        title={title}
        episodeTitle={currentEpisodeTitle}
        playing={playing}
        currentTime={currentTime}
        duration={duration}
        bufferedPct={bufferedPct}
        progressPct={progressPct}
        hoverTime={hoverTime}
        hoverX={hoverX}
        volume={volume}
        muted={muted}
        playbackRate={playbackRate}
        isFullscreen={isFullscreen}
        mediaType={mediaType}
        seasons={seasons}
        drawerSeason={drawerSeason}
        currentSeason={season}
        currentEpisode={episode}
        nextEpisodeNumber={nextEpisodeNumber}
        episodes={episodes}
        episodesLoading={episodesLoading}
        sources={sources}
        qualityIdx={qualityIdx}
        activeSource={activeSource}
        audioTracks={audioTracks}
        selectedAudio={selectedAudio}
        subtitles={subtitles}
        selectedSubUrl={selectedSubUrl}
        isFetchingExternalSubs={isFetchingExternalSubs}
        subOffset={subOffset}
        subSize={subSize}
        subBg={subBg}
        subBold={subBold}
        onSeek={handleTimelineSeek}
        onTimelineHover={handleTimelineHover}
        onTimelineLeave={() => setHoverTime(null)}
        onTogglePlay={togglePlay}
        onSeekBy={seekBy}
        onToggleMute={toggleMute}
        onChangeVolume={changeVolume}
        onChangePlaybackRate={changePlaybackRate}
        onToggleFullscreen={toggleFullscreen}
        onSetOpenMenu={setOpenMenu}
        onSelectQuality={selectQuality}
        onSelectAudio={selectAudioTrack}
        onSelectSubtitle={setSelectedSubUrl}
        onFetchExternalSubtitles={fetchExternalSubtitles}
        onChangeSubOffset={setSubOffset}
        onChangeSubSize={setSubSize}
        onChangeSubBg={setSubBg}
        onChangeSubBold={setSubBold}
        onResetSubtitleStyle={resetSubtitleStyle}
        onChangeDrawerSeason={setDrawerSeason}
        onSelectEpisode={selectEpisode}
      />
    </div>
  )
}
