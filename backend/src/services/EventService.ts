import { Event } from '../domain/entities/Event';
import { ConflictError, ValidationError } from '../domain/errors/DomainError';
import {
  CreateEventData,
  EventSearchCriteria,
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
    const data = this.validateCreateInput(input);

    const existing = await this.eventRepository.findByEventCode(data.eventCode);
    if (existing) {
      throw new ConflictError(
        `Event with code "${data.eventCode}" already exists`
      );
    }

    return this.eventRepository.create(data);
  }

  async listUpcomingEvents(): Promise<Event[]> {
    return this.eventRepository.findUpcoming(new Date());
  }

  async searchEvents(criteria: EventSearchCriteria): Promise<Event[]> {
    if (
      criteria.startDate &&
      criteria.endDate &&
      criteria.startDate > criteria.endDate
    ) {
      throw new ValidationError('startDate must be before or equal to endDate');
    }

    if (
      criteria.minPrice !== undefined &&
      criteria.maxPrice !== undefined &&
      criteria.minPrice > criteria.maxPrice
    ) {
      throw new ValidationError('minPrice must not exceed maxPrice');
    }

    return this.eventRepository.search({
      name: this.normalizeOptionalText(criteria.name),
      venue: this.normalizeOptionalText(criteria.venue),
      category: this.normalizeOptionalText(criteria.category)?.toLowerCase(),
      startDate: criteria.startDate,
      endDate: criteria.endDate,
      minPrice: criteria.minPrice,
      maxPrice: criteria.maxPrice,
    });
  }

  private normalizeOptionalText(value?: string): string | undefined {
    const trimmed = value?.trim();
    return trimmed ? trimmed : undefined;
  }

  private validateCreateInput(input: CreateEventInput): CreateEventData {
    return {
      eventCode: this.normalizeEventCode(input?.eventCode),
      name: this.requireText(input?.name, 'Event name is required'),
      venue: this.requireText(input?.venue, 'Venue is required'),
      category: this.normalizeCategory(input?.category),
      dateTime: this.validateDateTime(input?.dateTime),
      ticketPrice: this.validateTicketPrice(input?.ticketPrice),
      seatsAvailable: this.validateSeatsCount(input?.seatsAvailable, 0),
    };
  }

  private normalizeEventCode(value: unknown): string {
    return this.requireText(value, 'Event code is required').toUpperCase();
  }

  private normalizeCategory(value: unknown): string {
    return this.requireText(value, 'Category is required').toLowerCase();
  }

  private validateDateTime(value: unknown): Date {
    if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
      throw new ValidationError('A valid event date and time is required');
    }
    return value;
  }

  private validateTicketPrice(value: unknown): number {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      throw new ValidationError('Ticket price must be a non-negative number');
    }
    return value;
  }

  private validateSeatsCount(value: unknown, minSeats: number): number {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < minSeats) {
      throw new ValidationError(
        minSeats === 0
          ? 'Seats available must be a non-negative whole number'
          : `Seats must be a whole number of at least ${minSeats}`
      );
    }
    return value;
  }

  private requireText(value: unknown, message: string): string {
    if (typeof value !== 'string' || !value.trim()) {
      throw new ValidationError(message);
    }
    return value.trim();
  }
}
