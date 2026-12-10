import { Request, Response } from 'express';
import { BookingService } from '../../services/BookingService';
import { UnauthorizedError } from '../../domain/errors/DomainError';
import {
  bookingIdParamSchema,
  bookTicketsSchema,
} from '../validators/bookingValidators';
import { eventIdParamSchema } from '../validators/eventValidators';

/**
 * HTTP controller adapting booking endpoints to BookingService use cases.
 */
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  book = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const { id: eventId } = eventIdParamSchema.parse(req.params);
    const { tickets } = bookTicketsSchema.parse(req.body);
    const booking = await this.bookingService.bookTickets(
      req.user.userId,
      eventId,
      tickets
    );
    res.status(201).json(booking);
  };

  getMyBookings = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const bookings = await this.bookingService.getUserBookings(req.user.userId);
    res.status(200).json(bookings);
  };

  cancel = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const { id: bookingId } = bookingIdParamSchema.parse(req.params);
    const cancelled = await this.bookingService.cancelBooking(
      req.user.userId,
      bookingId
    );
    res.status(200).json(cancelled);
  };
}
