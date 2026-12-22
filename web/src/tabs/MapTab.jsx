import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { supabase } from '../lib/supabaseClient'

const pinkIcon = (label) =>
  L.divIcon({
    className: '',
    html: `<div style="background:#FF6FA5;color:white;border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-weight:700;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)">${label}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  })

function haversineKm(a, b) {
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export default function MapTab({ name, partner }) {
  const [mine, setMine] = useState(null)
  const [theirs, setTheirs] = useState(null)
  const [sharing, setSharing] = useState(false)
  const watchId = useRef(null)

  useEffect(() => {
    supabase
      .from('locations')
      .select('*')
      .then(({ data }) => {
        const mineRow = data?.find((r) => r.user_name === name)
        const theirRow = data?.find((r) => r.user_name === partner)
        if (mineRow?.sharing) setSharing(true)
        if (theirRow?.lat != null) setTheirs(theirRow)
      })

    const channel = supabase
      .channel('locations-listen')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'locations' },
        (payload) => {
          if (payload.new.user_name === partner) setTheirs(payload.new)
        },
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [name, partner])

  useEffect(() => {
    if (!sharing) {
      if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current)
      watchId.current = null
      return
    }
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        const point = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setMine(point)
        supabase
          .from('locations')
          .update({ lat: point.lat, lng: point.lng, updated_at: new Date().toISOString(), sharing: true })
          .eq('user_name', name)
          .then(() => {})
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 10_000 },
    )
    return () => {
      if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current)
    }
  }, [sharing, name])

  async function toggleSharing() {
    const next = !sharing
    setSharing(next)
    if (!next) {
      await supabase.from('locations').update({ sharing: false }).eq('user_name', name)
    }
  }

  const center = mine || theirs || { lat: -37.8136, lng: 144.9631 } // Melbourne CBD fallback

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: 12 }}>
        <button className="btn" onClick={toggleSharing}>
          {sharing ? 'Pause sharing' : 'Share my location'}
        </button>
        {mine && theirs && (
          <p style={{ margin: '8px 0 0', color: '#c98aa4' }}>
            {haversineKm(mine, theirs).toFixed(1)} km apart
          </p>
        )}
        <p style={{ fontSize: 12, color: '#c98aa4' }}>
          Location only updates while this tab is open.
        </p>
      </div>
      <div style={{ flex: 1 }}>
        <MapContainer center={[center.lat, center.lng]} zoom={12} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {mine && (
            <Marker position={[mine.lat, mine.lng]} icon={pinkIcon(name[0])}>
              <Popup>You</Popup>
            </Marker>
          )}
          {theirs && (
            <Marker position={[theirs.lat, theirs.lng]} icon={pinkIcon(partner[0])}>
              <Popup>{partner}</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
    </div>
  )
}
