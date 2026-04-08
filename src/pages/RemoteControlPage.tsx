import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useRemoteControlSender } from '../hooks/useRemoteControl'

export default function RemoteControlPage() {
  const [roomIdInput, setRoomIdInput] = useState('')
  const [connectedRoomId, setConnectedRoomId] = useState<string | null>(null)
  const { connected, send } = useRemoteControlSender(connectedRoomId)

  const connect = () => {
    const id = roomIdInput.trim()
    if (id) setConnectedRoomId(id)
  }

  const btn = (
    label: string,
    action: string,
    data?: Record<string, number | string>
  ) => (
    <button
      className="remote-btn"
      disabled={!connected}
      onClick={() => send(action, data)}
    >
      {label}
    </button>
  )

  return (
    <div className="page remote-page">
      <div className="remote-header">
        <Link to="/" className="back-btn">
          ←
        </Link>
        <h1>Remote Control</h1>
        <div className={`conn-dot ${connected ? 'on' : 'off'}`} />
      </div>

      {!connectedRoomId ? (
        <div className="room-connect">
          <p>Enter the Room ID shown on the player screen (📱 badge in the top bar):</p>
          <input
            type="text"
            inputMode="numeric"
            className="room-input"
            placeholder="12345"
            maxLength={5}
            value={roomIdInput}
            onChange={(e) => setRoomIdInput(e.target.value.replace(/\D/g, ''))}
            onKeyDown={(e) => e.key === 'Enter' && connect()}
            autoFocus
          />
          <button className="btn-primary" onClick={connect}>
            Connect
          </button>
        </div>
      ) : (
        <div className="remote-controls">
          <div className="remote-status">
            <span>
              Room: <strong>{connectedRoomId}</strong>
            </span>
            <span className={`status-dot ${connected ? 'green' : 'red'}`}>
              {connected ? '● Connected' : '● Disconnected'}
            </span>
            <button
              className="btn-small"
              onClick={() => setConnectedRoomId(null)}
            >
              Disconnect
            </button>
          </div>

          {/* Episode navigation */}
          <div className="remote-section">
            <div className="remote-row">
              {btn('⏮ Prev Ep', 'PREV_EPISODE')}
              {btn('Next Ep ⏭', 'NEXT_EPISODE')}
            </div>
          </div>

          {/* Seek + Play */}
          <div className="remote-section">
            <div className="remote-row">
              {btn('⏪ −10s', 'SEEK', { relative: -10 })}
              {btn('⏯ Play/Pause', 'TOGGLE_PLAY')}
              {btn('+10s ⏩', 'SEEK', { relative: 10 })}
            </div>
          </div>

          {/* Volume */}
          <div className="remote-section">
            <div className="remote-row">
              {btn('🔉 Vol −', 'VOLUME', { relative: -0.1 })}
              {btn('Vol + 🔊', 'VOLUME', { relative: 0.1 })}
            </div>
          </div>

          {/* Display */}
          <div className="remote-section">
            <div className="remote-row">
              {btn('⛶ Fullscreen', 'FULLSCREEN_PROMPT')}
              {btn('⧉ PiP', 'PIP')}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
