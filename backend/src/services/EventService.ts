import { Event } from '../domain/entities/Event';
import {
  CreateEventData,
  IEventRepository,
} from '../domain/repositories/IEventRepository';

export type CreateEventInput = CreateEventData;

/**
 * Application service managing event catalog, search, and seat inventory.
 * Depends strictly on IEventRepository (Dependency Inversion Principle).
 */
export class EventService {
  constructor(private readonly eventRepository: IEventRepository) {}

  async createEvent(input: CreateEventInput): Promise<Event> {
    const normalizedCode = input.eventCode.trim().toUpperCase();
    await this.eventRepository.findByEventCode(normalizedCode);

    return this.eventRepository.create({
      eventCode: normalizedCode,
      name: input.name.trim(),
      venue: input.venue.trim(),
      category: input.category.trim().toLowerCase(),
      dateTime: input.dateTime,
      ticketPrice: input.ticketPrice,
      seatsAvailable: input.seatsAvailable,
    });
  }
}
