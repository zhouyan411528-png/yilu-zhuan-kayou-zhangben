import { Body, Controller, Get, Headers, Patch, Post, Put } from '@nestjs/common';
import { AppService } from '@/app.service';

type DriverRole = 'car_owner' | 'hired_driver' | 'external_driver' | 'fleet_owner';

interface UserProfile {
  userId: string;
  openid: string;
  token: string;
  nickName: string;
  avatarUrl: string;
  role?: DriverRole;
  roleSkipped?: boolean;
  profileCompleted: boolean;
  vehicleCompleted: boolean;
}

interface VehicleProfile {
  userId?: string;
  vehicleType?: string;
  fuelConsumption?: number;
  fuelPrice?: number;
  monthlyFixedCost?: number;
  loanOrRent?: number;
  insurance?: number;
  otherFixedCost?: number;
}

@Controller()
export class AppController {
  private users = new Map<string, UserProfile>();
  private tokenToUserId = new Map<string, string>();
  private vehicles = new Map<string, VehicleProfile>();

  constructor(private readonly appService: AppService) {}

  @Get('hello')
  getHello(): { status: string; data: string } {
    return {
      status: 'success',
      data: this.appService.getHello()
    };
  }

  @Get('health')
  getHealth(): { status: string; data: string } {
    return {
      status: 'success',
      data: new Date().toISOString(),
    };
  }

  @Post('login')
  login(@Body() body: { code?: string }) {
    const code = body.code || `dev-${Date.now()}`;
    const openid = `openid_${Buffer.from(code).toString('hex').slice(0, 18)}`;
    const existed = [...this.users.values()].find(user => user.openid === openid);
    if (existed) {
      return { code: 200, msg: 'success', data: existed };
    }
    const userId = `user_${this.users.size + 1}`;
    const token = `token_${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const user: UserProfile = {
      userId,
      openid,
      token,
      nickName: '',
      avatarUrl: '',
      profileCompleted: false,
      vehicleCompleted: false,
    };
    this.users.set(userId, user);
    this.tokenToUserId.set(token, userId);
    return { code: 200, msg: 'success', data: user };
  }

  @Get('users/me')
  getMe(@Headers('authorization') authorization?: string) {
    const user = this.getUserByAuth(authorization);
    return { code: 200, msg: 'success', data: user };
  }

  @Patch('users/me/role')
  updateRole(@Headers('authorization') authorization: string | undefined, @Body() body: { role?: DriverRole }) {
    const user = this.getUserByAuth(authorization);
    if (body.role) {
      user.role = body.role;
      user.roleSkipped = false;
    } else {
      user.roleSkipped = true;
    }
    this.users.set(user.userId, user);
    return { code: 200, msg: 'success', data: user };
  }

  @Get('vehicle')
  getVehicle(@Headers('authorization') authorization?: string) {
    const user = this.getUserByAuth(authorization);
    return { code: 200, msg: 'success', data: this.vehicles.get(user.userId) || null };
  }

  @Put('vehicle')
  saveVehicle(@Headers('authorization') authorization: string | undefined, @Body() body: VehicleProfile) {
    const user = this.getUserByAuth(authorization);
    const vehicle = { ...body, userId: user.userId };
    this.vehicles.set(user.userId, vehicle);
    user.vehicleCompleted = Boolean(vehicle.vehicleType && vehicle.fuelConsumption && vehicle.fuelPrice);
    this.users.set(user.userId, user);
    return { code: 200, msg: 'success', data: vehicle };
  }

  private getUserByAuth(authorization?: string): UserProfile {
    const token = authorization?.replace(/^Bearer\s+/i, '');
    const userId = token ? this.tokenToUserId.get(token) : undefined;
    if (userId && this.users.has(userId)) {
      return this.users.get(userId)!;
    }
    const fallback = [...this.users.values()][0];
    if (fallback) return fallback;
    const user: UserProfile = {
      userId: 'user_dev',
      openid: 'openid_dev',
      token: 'token_dev',
      nickName: '',
      avatarUrl: '',
      profileCompleted: false,
      vehicleCompleted: false,
    };
    this.users.set(user.userId, user);
    this.tokenToUserId.set(user.token, user.userId);
    return user;
  }
}
