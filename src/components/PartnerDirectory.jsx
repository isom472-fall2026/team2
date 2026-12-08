import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyList } from './ListFeedback'
import SiteLoader from './SiteLoader'
import { supabase } from '../supabase'
import { getDatabaseErrorMessage } from '../databaseErrors'
import {
  partnerUniversityAirports,
  partnerUniversityCoordinates,
  partnerUniversityFlags,
  partnerUniversityWebsites,
} from '../partnerUniversities'

const PartnerUniversityMap = lazy(() => import('./PartnerUniversityMap'))
const carouselPixelsPerSecond = 48
const carouselArrowDuration = 320
const universityFields = 'university_id, name, logo_url, details, country(name, city)'

function readCarouselGeometry(track, repeat) {
  const start = track.getBoundingClientRect().left
  return {
    cardOffsets: Array.from(track.children, (card) => card.getBoundingClientRect().left - start),
    loopWidth: repeat ? repeat.getBoundingClientRect().left - start : 0,
  }
}

function firstVisibleCard(cardOffsets, position) {
  return Math.max(0, cardOffsets.findIndex((offset) => offset >= position - 1))
}

function wrapPosition(position, loopWidth) {
  return ((position % loopWidth) + loopWidth) % loopWidth
}

function UniversityLocation({ country }) {
  const location = [country?.city?.trim(), country?.name?.trim()].filter(Boolean).join(', ')
  return <span className="partner-directory__location">{location || 'Location unavailable'}</span>
}

function UniversityCardContents({ university }) {
  return (
    <>
      <span className="partner-directory__logo">
        {university.logo_url ? (
          <img src={university.logo_url} alt="" />
        ) : (
          <span aria-hidden="true">{university.name.charAt(0)}</span>
        )}
      </span>
      <span className="partner-directory__university-name">
        {university.name}
        <UniversityLocation country={university.country} />
      </span>
    </>
  )
}

export default function PartnerUniversitiesRoute() {
  const [universities, setUniversities] = useState([])
  const [homeUniversity, setHomeUniversity] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedUniversityId, setSelectedUniversityId] = useState(null)
  const [showAirport, setShowAirport] = useState(false)
  const [focusedCard, setFocusedCard] = useState(0)
  const [carouselOverflows, setCarouselOverflows] = useState(false)
  const [canAutoScroll, setCanAutoScroll] = useState(false)
  const [isAutoScrollPaused, setIsAutoScrollPaused] = useState(false)
  const carouselArrows = useRef(null)
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const repeatedTrackRef = useRef(null)
  const arrowAnimation = useRef(null)
  const detailsHeading = useRef(null)
  const detailsTrigger = useRef(null)
  const focusDetails = useRef(false)
  const cancelArrowAnimation = useCallback(() => {
    if (!arrowAnimation.current) return
    window.cancelAnimationFrame(arrowAnimation.current.frameId)
    arrowAnimation.current = null
  }, [])

  useEffect(() => {
    let isCurrent = true
    const loadUniversities = async () => {
      let result = await supabase
        .from('partneruniversity')
        .select(`${universityFields}, latitude, longitude, airport_name, airport_code, airport_latitude, airport_longitude`)
        .eq('available', true)
        .order('name')
      // Until the #114 migration has run, the airport columns do not exist yet.
      if (result.error?.message.includes('airport')) {
        result = await supabase
          .from('partneruniversity')
          .select(`${universityFields}, latitude, longitude`)
          .eq('available', true)
          .order('name')
      }
      if (result.error?.message.includes('latitude') || result.error?.message.includes('longitude')) {
        result = await supabase
          .from('partneruniversity')
          .select(universityFields)
          .eq('available', true)
          .order('name')
      }
      if (!isCurrent) return
      if (result.error) setError(getDatabaseErrorMessage(result.error))
      else {
        const mappedUniversities = (result.data || []).map((university) => ({
          ...university,
          latitude: university.latitude ?? partnerUniversityCoordinates[university.name]?.[0],
          longitude: university.longitude ?? partnerUniversityCoordinates[university.name]?.[1],
        }))
        const kuwaitUniversity = mappedUniversities.find((university) => university.university_id === 4)
        const availableUniversities = mappedUniversities.filter((university) => university.university_id !== 4)
        setHomeUniversity(kuwaitUniversity || {
          university_id: 4,
          name: 'Kuwait University',
          details: 'Kuwait University is the home institution for this exchange directory.',
        })
        setUniversities(availableUniversities)
      }
      setIsLoading(false)
    }
    loadUniversities().catch((loadError) => {
      if (!isCurrent) return
      setError(getDatabaseErrorMessage(loadError))
      setIsLoading(false)
    })

    return () => {
      isCurrent = false
    }
  }, [])

  // Universities added from the portal carry their airport in the database; the original
  // ones still use the researched list above.
  const airports = useMemo(() => ({
    ...partnerUniversityAirports,
    ...Object.fromEntries(universities
      .filter((university) => university.airport_code && university.airport_latitude != null && university.airport_longitude != null)
      .map((university) => [university.name, {
        name: university.airport_name,
        code: university.airport_code,
        coordinates: [Number(university.airport_longitude), Number(university.airport_latitude)],
      }])),
  }), [universities])
  const selectedUniversity = universities.find((university) => university.university_id === selectedUniversityId)
  const detailsUniversity = selectedUniversity || homeUniversity
  const universityWebsite = partnerUniversityWebsites[selectedUniversity?.name]
  const selectUniversity = useCallback((universityId) => {
    setSelectedUniversityId(universityId)
    setShowAirport(false)
  }, [])

  useEffect(() => {
    if (!focusDetails.current) return
    focusDetails.current = false
    detailsHeading.current?.focus()
  }, [selectedUniversityId])

  useEffect(() => {
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!viewport || !track || universities.length < 2) return undefined

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateAvailability = () => {
      const { paddingLeft, paddingRight } = getComputedStyle(viewport)
      const availableWidth = viewport.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)
      const overflows = track.offsetWidth > availableWidth + 1
      setCarouselOverflows(overflows)
      setCanAutoScroll(overflows && !motionPreference.matches)
    }
    const observer = new ResizeObserver(updateAvailability)
    observer.observe(viewport)
    observer.observe(track)
    motionPreference.addEventListener('change', updateAvailability)
    updateAvailability()

    return () => {
      observer.disconnect()
      motionPreference.removeEventListener('change', updateAvailability)
    }
  }, [universities.length])

  useEffect(() => cancelArrowAnimation, [canAutoScroll, cancelArrowAnimation])

  useEffect(() => {
    if (!canAutoScroll || isAutoScrollPaused || selectedUniversityId !== null) return undefined
    const viewport = viewportRef.current
    const track = trackRef.current
    const repeat = repeatedTrackRef.current
    if (!viewport || !track || !repeat) return undefined
    const canHover = window.matchMedia('(hover: hover)')

    let geometry = readCarouselGeometry(track, repeat)
    const measureTrack = () => { geometry = readCarouselGeometry(track, repeat) }
    const observer = new ResizeObserver(measureTrack)
    observer.observe(viewport)
    observer.observe(track)

    let frameId
    let lastFrameTime
    let scrollPosition = viewport.scrollLeft
    let lastWrittenPosition = scrollPosition
    let lastTabStop = -1
    const resetFrameTime = () => { lastFrameTime = undefined }
    document.addEventListener('visibilitychange', resetFrameTime)

    const advanceCarousel = (now) => {
      const actualPosition = viewport.scrollLeft
      const arrows = carouselArrows.current
      const isUsingArrows = arrows?.contains(document.activeElement) && document.activeElement.matches(':focus-visible')
      const isHovering = canHover.matches && (viewport.matches(':hover') || arrows?.matches(':hover'))
      const isInteracting = viewport.matches(':focus-within, :active') || isUsingArrows || isHovering
      if (document.hidden || arrowAnimation.current || isInteracting || actualPosition !== lastWrittenPosition) {
        scrollPosition = actualPosition
        lastWrittenPosition = actualPosition
        resetFrameTime()
      } else {
        const { cardOffsets, loopWidth } = geometry
        if (lastFrameTime !== undefined && loopWidth > 0) {
          // Keep the fractional distance because browsers can round the native scroll position.
          scrollPosition = (scrollPosition + (now - lastFrameTime) * carouselPixelsPerSecond / 1000) % loopWidth
          viewport.scrollLeft = scrollPosition
          lastWrittenPosition = viewport.scrollLeft

          const visibleCard = firstVisibleCard(cardOffsets, scrollPosition)
          if (visibleCard !== lastTabStop) {
            lastTabStop = visibleCard
            setFocusedCard(visibleCard)
          }
        }
        lastFrameTime = now
      }
      frameId = window.requestAnimationFrame(advanceCarousel)
    }

    frameId = window.requestAnimationFrame(advanceCarousel)
    return () => {
      window.cancelAnimationFrame(frameId)
      document.removeEventListener('visibilitychange', resetFrameTime)
      observer.disconnect()
    }
  }, [canAutoScroll, isAutoScrollPaused, selectedUniversityId])

  const openDetails = (universityId, trigger) => {
    detailsTrigger.current = trigger
    if (universityId === selectedUniversityId) detailsHeading.current?.focus()
    else focusDetails.current = true
    selectUniversity(universityId)
  }

  const resetSelection = useCallback(() => {
    detailsTrigger.current = null
    selectUniversity(null)
  }, [selectUniversity])

  const closeDetails = () => {
    const trigger = detailsTrigger.current ?? trackRef.current?.children[focusedCard]
    resetSelection()
    trigger?.focus()
  }

  const focusCard = (index) => {
    const wrappedIndex = (index + universities.length) % universities.length
    trackRef.current?.children[wrappedIndex]?.focus()
  }

  const scrollWithArrow = (direction, control) => {
    const viewport = viewportRef.current
    const { cardOffsets, loopWidth } = readCarouselGeometry(trackRef.current, repeatedTrackRef.current)
    const lastPosition = viewport.scrollWidth - viewport.clientWidth
    // A finite strip can reach its end before the last card reaches the leading edge.
    const stops = loopWidth > 0 ? cardOffsets : [...cardOffsets.filter((offset) => offset < lastPosition - 1), lastPosition]
    const from = arrowAnimation.current?.position ?? viewport.scrollLeft
    const target = arrowAnimation.current?.destination ?? from
    const position = loopWidth > 0 ? wrapPosition(target, loopWidth) : target
    const lapStart = target - position
    const next = stops.find((offset) => offset > position + 1) ?? stops[0] + loopWidth
    const previous = stops.findLast((offset) => offset < position - 1) ?? stops.at(-1) - loopWidth
    const destination = lapStart + (direction === 'next' ? next : previous)

    control.focus({ preventScroll: true })
    cancelArrowAnimation()
    if (loopWidth <= 0) {
      viewport.scrollLeft = destination
      setFocusedCard(firstVisibleCard(cardOffsets, viewport.scrollLeft))
      return
    }

    let startTime
    const motion = { destination, position: from, frameId: null }
    const animateArrow = (now) => {
      startTime ??= now
      const progress = Math.min((now - startTime) / carouselArrowDuration, 1)
      const eased = progress * progress * (3 - 2 * progress)
      motion.position = from + (destination - from) * eased
      viewport.scrollLeft = wrapPosition(motion.position, loopWidth)
      if (progress === 1) {
        arrowAnimation.current = null
        setFocusedCard(firstVisibleCard(cardOffsets, viewport.scrollLeft))
      } else {
        motion.frameId = window.requestAnimationFrame(animateArrow)
      }
    }
    arrowAnimation.current = motion
    motion.frameId = window.requestAnimationFrame(animateArrow)
  }

  const navigateCards = (event, index) => {
    const targetIndex = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: universities.length - 1,
    }[event.key]
    if (targetIndex === undefined || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    focusCard(targetIndex)
  }

  if (isLoading) return <SiteLoader inline message="Loading partner universities…" />

  return (
    <section className="partner-directory" aria-labelledby="partner-directory-heading" onKeyDown={(event) => {
      if (event.key === 'Escape' && selectedUniversity && !event.defaultPrevented) {
        event.preventDefault()
        closeDetails()
      }
    }}>
      <div className="partner-directory__intro">
        <h1 id="partner-directory-heading">Our partner universities</h1>
        <p>Explore the institutions that make exchange opportunities around the world possible.</p>
      </div>
      {error && <p className="partner-directory__status partner-directory__status--error" role="alert">{error}</p>}
      {!error && universities.length === 0 && (
        <div className="partner-directory__carousel">
          <EmptyList illustration="universities" action={<Link className="btn btn--secondary" to="/about">Explore the exchange program</Link>}>
            No partner universities are available yet.
          </EmptyList>
        </div>
      )}
      {!error && universities.length > 0 && (
        <>
          <div className="partner-directory__carousel" role="group" aria-label="Partner university carousel">
            {carouselOverflows && (
              <div className="partner-directory__carousel-controls">
                {canAutoScroll && (
                  <button
                    className="btn btn--secondary partner-directory__rotation"
                    type="button"
                    aria-label={isAutoScrollPaused ? 'Play automatic scrolling' : 'Pause automatic scrolling'}
                    aria-controls="partner-university-cards"
                    onClick={() => setIsAutoScrollPaused((paused) => !paused)}
                  >
                    {isAutoScrollPaused ? 'Play' : 'Pause'}
                  </button>
                )}
                <div className="partner-directory__carousel-arrows" ref={carouselArrows}>
                  <button className="btn btn--secondary" type="button" onClick={(event) => scrollWithArrow('previous', event.currentTarget)} aria-label="Previous university" aria-controls="partner-university-cards">‹</button>
                  <button className="btn btn--secondary" type="button" onClick={(event) => scrollWithArrow('next', event.currentTarget)} aria-label="Next university" aria-controls="partner-university-cards">›</button>
                </div>
              </div>
            )}
            <div
              className={`partner-directory__viewport${canAutoScroll ? ' partner-directory__viewport--looping' : ''}`}
              ref={viewportRef}
              onPointerDown={cancelArrowAnimation}
              onWheel={cancelArrowAnimation}
            >
              <div className="partner-directory__track" id="partner-university-cards">
                <div className="partner-directory__sequence" ref={trackRef}>
                  {universities.map((university, index) => (
                    <button
                      className="partner-directory__university list-reveal"
                      type="button"
                      key={university.university_id}
                      data-reveal
                      style={{ '--rd': `${index * 50}ms` }}
                      tabIndex={index === focusedCard ? 0 : -1}
                      aria-expanded={university.university_id === selectedUniversityId}
                      aria-controls="partner-university-details"
                      aria-keyshortcuts="ArrowLeft ArrowRight Home End Enter Escape"
                      onFocus={() => {
                        cancelArrowAnimation()
                        setFocusedCard(index)
                      }}
                      onKeyDown={(event) => navigateCards(event, index)}
                      onClick={(event) => openDetails(university.university_id, event.currentTarget)}
                    >
                      <UniversityCardContents university={university} />
                    </button>
                  ))}
                </div>
                {canAutoScroll && (
                  <div className="partner-directory__sequence" ref={repeatedTrackRef} aria-hidden="true">
                    {universities.map((university, index) => (
                      <div
                        className="partner-directory__university"
                        key={university.university_id}
                        onClick={() => openDetails(university.university_id, trackRef.current?.children[index])}
                      >
                        <UniversityCardContents university={university} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          <section className="partner-directory__browser" aria-label="Partner university directory">
            <aside className="partner-directory__list">
              <h2>Partner university directory</h2>
              <div className="partner-directory__list-scroll">
                {universities.map((university, index) => (
                  <button
                    className={`partner-directory__list-item list-reveal${university.university_id === selectedUniversityId ? ' partner-directory__list-item--active' : ''}`}
                    type="button"
                    key={university.university_id}
                    data-reveal
                    style={{ '--rd': `${index * 50}ms` }}
                    aria-expanded={university.university_id === selectedUniversityId}
                    aria-controls="partner-university-details"
                    onClick={(event) => openDetails(university.university_id, event.currentTarget)}
                  >
                    <span className="partner-directory__list-flag" aria-hidden="true">{partnerUniversityFlags[university.name] || '🌐'}</span>
                    <span>
                      {university.name}
                      <UniversityLocation country={university.country} />
                    </span>
                  </button>
                ))}
              </div>
            </aside>
            <div className="partner-directory__details" id="partner-university-details">
              {detailsUniversity && (
                <>
                  <div className="partner-directory__details-copy">
                    <div className="partner-directory__selected-logo">
                      {detailsUniversity.logo_url ? (
                        <img src={detailsUniversity.logo_url} alt="" />
                      ) : (
                        <span aria-hidden="true">{detailsUniversity.name.charAt(0)}</span>
                      )}
                    </div>
                    <h2 ref={detailsHeading} tabIndex={-1}>{detailsUniversity.name}</h2>
                    <p>{detailsUniversity.details || 'University details are not available yet.'}</p>
                    {selectedUniversity && (
                      <div className="partner-directory__details-actions">
                        <button className="btn btn--secondary" type="button" onClick={() => setShowAirport((isVisible) => !isVisible)}>
                          {showAirport ? 'Hide airport recommendation' : 'Recommended arrival airport'}
                        </button>
                        {showAirport && (
                          <p className="partner-directory__airport" role="status">
                            {airports[selectedUniversity.name]?.name || 'Airport information is not available'} ({airports[selectedUniversity.name]?.code || '—'})
                            {airports[selectedUniversity.name]?.route && (
                              <span>{airports[selectedUniversity.name].route}</span>
                            )}
                            {airports[selectedUniversity.name]?.distanceKm != null && (
                              <span>
                                {airports[selectedUniversity.name].distanceKm} km by road · approximately {airports[selectedUniversity.name].driveMinutes} minutes by car
                              </span>
                            )}
                          </p>
                        )}
                        {universityWebsite && (
                          <a className="btn btn--secondary" href={universityWebsite} target="_blank" rel="noopener noreferrer">
                            Visit university website
                          </a>
                        )}
                        <button className="btn btn--secondary" type="button" onClick={closeDetails}>Close details</button>
                      </div>
                    )}
                  </div>
                  <Suspense fallback={<div className="partner-directory__map-shell" />}>
                    <PartnerUniversityMap
                      airports={airports}
                      universities={universities}
                      homeUniversity={homeUniversity}
                      selectedUniversity={selectedUniversity}
                      onSelect={selectUniversity}
                      onResetSelection={resetSelection}
                      showAirport={showAirport}
                    />
                  </Suspense>
                </>
              )}
            </div>
          </section>
        </>
      )}
    </section>
  )
}
