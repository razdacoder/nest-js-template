import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiEndpoint } from '../../common/decorators/api-endpoint.decorator';
import { ApiResponseData } from '../../common/decorators/api-response-data.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ResponseMessage('User created successfully')
  @ApiEndpoint({
    tags: ['Users'],
    summary: 'Create user',
    description: 'Create a new user account',
  })
  @ApiResponseData(UserResponseDto, {
    status: 201,
    description: 'The user has been created',
  })
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  @ResponseMessage('Users retrieved successfully')
  @ApiEndpoint({
    tags: ['Users'],
    summary: 'List users',
    description: 'List every user',
  })
  @ApiResponseData(UserResponseDto, { isArray: true })
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ResponseMessage('User retrieved successfully')
  @ApiEndpoint({
    tags: ['Users'],
    summary: 'Get user',
    description: 'Get a single user by id',
  })
  @ApiResponseData(UserResponseDto)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @ResponseMessage('User updated successfully')
  @ApiEndpoint({
    tags: ['Users'],
    summary: 'Update user',
    description: 'Partially update a user by id',
  })
  @ApiResponseData(UserResponseDto)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  @ResponseMessage('User deleted successfully')
  @ApiEndpoint({
    tags: ['Users'],
    summary: 'Delete user',
    description: 'Delete a user by id',
  })
  @ApiResponseData(UserResponseDto)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}
