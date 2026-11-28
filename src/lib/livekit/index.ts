import "server-only";

/**
 * LiveKit server integration boundary for WebRTC live auction rooms.
 * Video streaming is strictly separated from the authoritative PostgreSQL bidding engine.
 */
export interface LiveKitRoomConfig {
  roomName: string;
  participantIdentity: string;
  canPublish: boolean;
}
