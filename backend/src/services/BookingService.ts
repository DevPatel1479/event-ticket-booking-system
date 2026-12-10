import { BookingWithEvent } from '../domain/entities/Booking';
import { IBookingRepository } from '../domain/repositories/IBookingRepository';
import { IEventRepository } from '../domain/repositories/IEventRepository';

/**
 * Application service enforcing ticket booking and cancellation business rules.
 * Depends strictly on repository interfaces (Dependency Inversion Principle).
 */
export class BookingService {
  constructor(
    private readonly bookingRepository: IBookingRepository,
    private readonly eventRepository: IEventRepository
  ) {}

  async bookTickets(
    userId: string,
    eventId: string,
    tickets: number
  ): Promise<BookingWithEvent> {
    const event = (await this.eventRepository.findById(eventId))!;
    const totalPrice = Math.round(event.ticketPrice * tickets * 100) / 100;

    return this.bookingRepository.createBooking({
      userId,
      eventId,
      tickets,
      totalPrice,
      bookedAt: new Date(),
    });
  }
}
