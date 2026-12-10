import { Event } from '../domain/entities/Event';
import { ConflictError, ValidationError } from '../domain/errors/DomainError';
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
    const eventCode = this.requireText(
      input?.eventCode,
      'Event code is required'
    ).toUpperCase();
    const name = this.requireText(input?.name, 'Event name is required');
    const venue = this.requireText(input?.venue, 'Venue is required');
    const category = this.requireText(
      input?.category,
      'Category is required'
    ).toLowerCase();

    if (
      !(input.dateTime instanceof Date) ||
      Number.isNaN(input.dateTime.getTime())
    ) {
      throw new ValidationError('A valid event date and time is required');
    }
    if (typeof input.ticketPrice !== 'number' || !Number.isFinite(input.ticketPrice) || input.ticketPrice < 0) {
      throw new ValidationError('Ticket price must be a non-negative number');
    }
    if (!Number.isInteger(input.seatsAvailable) || input.seatsAvailable < 0) {
      throw new ValidationError('Seats available must be a non-negative whole number');
    }

    const existing = await this.eventRepository.findByEventCode(eventCode);
    if (existing) {
      throw new ConflictError(`Event with code "${eventCode}" already exists`);
    }

    return this.eventRepository.create({
      eventCode,
      name,
      venue,
      category,
      dateTime: input.dateTime,
      ticketPrice: input.ticketPrice,
      seatsAvailable: input.seatsAvailable,
    });
  }

  private requireText(value: unknown, message: string): string {
    if (typeof value !== 'string' || !value.trim()) {
      throw new ValidationError(message);
    }
    return value.trim();
  }
}
