import { HttpException, HttpStatus } from '@nestjs/common';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';

describe('HttpExceptionFilter', () => {
  it('formats HttpException responses', () => {
    const filter = new HttpExceptionFilter();
    const mockJson = jest.fn();
    const mockStatus = jest.fn(() => ({ json: mockJson }));
    const mockResponse: any = { status: mockStatus };
    const mockRequest: any = { url: '/test', method: 'GET', id: 'rid' };
    const host: any = {
      switchToHttp: () => ({ getResponse: () => mockResponse, getRequest: () => mockRequest }),
    };

    filter.catch(new HttpException({ message: 'Bad' }, HttpStatus.BAD_REQUEST), host);

    expect(mockStatus).toHaveBeenCalledWith(400);
    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 400, path: '/test', method: 'GET', requestId: 'rid' }),
    );
  });
});


