import { Event } from '../domain/entities/Event';
import { ConflictError } from '../domain/errors/DomainError';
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
    const existing = await this.eventRepository.findByEventCode(normalizedCode);
    if (existing) {
      throw new ConflictError(
        `Event with code "${normalizedCode}" already exists`
      );
    }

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
