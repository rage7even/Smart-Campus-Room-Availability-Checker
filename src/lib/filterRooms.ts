import type { Room } from '@/types';

export function filterRooms(
  rooms: Room[],
  attendeeCount: number,
  selectedEquipment: string[],
): Room[] {
  return rooms.filter(
    (room) =>
      room.capacity >= attendeeCount &&
      selectedEquipment.every((item) => room.features.includes(item)),
  );
}

export function selectedMatchingRoom(matchingRooms: Room[], selectedId: string | null): Room | null {
  return matchingRooms.find((room) => room.id === selectedId) ?? null;
}
