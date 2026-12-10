import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EventService } from '../../../src/services/EventService';
import { IEventRepository } from '../../../src/domain/repositories/IEventRepository';
import { Event } from '../../../src/domain/entities/Event';
import {
  ConflictError,
  ValidationError,
} from '../../../src/domain/errors/DomainError';

function createMockEventRepository() {
  return {
    create: vi.fn(),
    findById: vi.fn(),
    findByEventCode: vi.fn(),
    findUpcoming: vi.fn(),
    search: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    hasBookings: vi.fn(),
    addSeats: vi.fn(),
  };
}

describe('EventService', () => {
  let eventRepo: ReturnType<typeof createMockEventRepository>;
  let eventService: EventService;

  const futureDate = new Date('2027-06-15T18:00:00.000Z');
  const sampleEvent: Event = {
    id: 'event-1',
    eventCode: 'CONF-2027',
    name: 'Tech Summit 2027',
    venue: 'Grand Hall',
    category: 'conference',
    dateTime: futureDate,
    ticketPrice: 99.5,
    seatsAvailable: 120,
    createdAt: new Date('2026-12-10T10:00:00.000Z'),
    updatedAt: new Date('2026-12-10T10:00:00.000Z'),
  };

  beforeEach(() => {
    eventRepo = createMockEventRepository();
    eventService = new EventService(eventRepo as unknown as IEventRepository);
  });

  describe('createEvent', () => {
    it('creates a new event with trimmed fields and uppercase eventCode', async () => {
      eventRepo.findByEventCode.mockResolvedValue(null);
      eventRepo.create.mockResolvedValue(sampleEvent);

      const created = await eventService.createEvent({
        eventCode: '  conf-2027  ',
        name: '  Tech Summit 2027  ',
        venue: '  Grand Hall  ',
        category: '  Conference  ',
        dateTime: futureDate,
        ticketPrice: 99.5,
        seatsAvailable: 120,
      });

      expect(eventRepo.findByEventCode).toHaveBeenCalledWith('CONF-2027');
      expect(eventRepo.create).toHaveBeenCalledWith({
        eventCode: 'CONF-2027',
        name: 'Tech Summit 2027',
        venue: 'Grand Hall',
        category: 'conference',
        dateTime: futureDate,
        ticketPrice: 99.5,
        seatsAvailable: 120,
      });
      expect(created).toEqual(sampleEvent);
    });

    it('throws ConflictError when an event with the same eventCode already exists', async () => {
      eventRepo.findByEventCode.mockResolvedValue(sampleEvent);

      await expect(
        eventService.createEvent({
          eventCode: 'conf-2027',
          name: 'Another Summit',
          venue: 'Main Arena',
          category: 'conference',
          dateTime: futureDate,
          ticketPrice: 50,
          seatsAvailable: 100,
        })
      ).rejects.toThrow(ConflictError);

      expect(eventRepo.create).not.toHaveBeenCalled();
    });

    it('throws ValidationError when eventCode, name, venue, or category is blank', async () => {
      const base = {
        eventCode: 'CONF-2027',
        name: 'Tech Summit 2027',
        venue: 'Grand Hall',
        category: 'conference',
        dateTime: futureDate,
        ticketPrice: 99.5,
        seatsAvailable: 120,
      };

      await expect(
        eventService.createEvent({ ...base, eventCode: '   ' })
      ).rejects.toThrow(ValidationError);
      await expect(
        eventService.createEvent({ ...base, name: '   ' })
      ).rejects.toThrow(ValidationError);
      await expect(
        eventService.createEvent({ ...base, venue: '' })
      ).rejects.toThrow(ValidationError);
      await expect(
        eventService.createEvent({ ...base, category: '   ' })
      ).rejects.toThrow(ValidationError);

      expect(eventRepo.create).not.toHaveBeenCalled();
    });

    it('throws ValidationError when ticketPrice is negative or seatsAvailable is invalid', async () => {
      const base = {
        eventCode: 'CONF-2027',
        name: 'Tech Summit 2027',
        venue: 'Grand Hall',
        category: 'conference',
        dateTime: futureDate,
        ticketPrice: 99.5,
        seatsAvailable: 120,
      };

      await expect(
        eventService.createEvent({ ...base, ticketPrice: -10 })
      ).rejects.toThrow(ValidationError);
      await expect(
        eventService.createEvent({ ...base, seatsAvailable: -1 })
      ).rejects.toThrow(ValidationError);
      await expect(
        eventService.createEvent({ ...base, seatsAvailable: 10.5 })
      ).rejects.toThrow(ValidationError);

      expect(eventRepo.create).not.toHaveBeenCalled();
    });

    it('throws ValidationError when dateTime is invalid', async () => {
      await expect(
        eventService.createEvent({
          eventCode: 'CONF-2027',
          name: 'Tech Summit 2027',
          venue: 'Grand Hall',
          category: 'conference',
          dateTime: new Date('invalid-date'),
          ticketPrice: 99.5,
          seatsAvailable: 120,
        })
      ).rejects.toThrow(ValidationError);

      expect(eventRepo.create).not.toHaveBeenCalled();
    });
  });
});
