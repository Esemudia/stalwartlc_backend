import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Public } from './public.decorator';

@ApiTags('Auth')
@Controller('api/v1/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login and get JWT token (or MFA challenge)' })
  @ApiResponse({ status: 200, description: 'Return access token or MFA challenge' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() loginDto: LoginDto) {
    const user = await this.authService.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.authService.login(user);
  }

  @Public()
  @Post('mfa/verify')
  @ApiOperation({ summary: 'Verify 6-digit MFA code and issue JWT token' })
  async verifyMfa(@Body() body: { mfaToken: string; code: string }) {
    return this.authService.verifyMfaOtp(body.mfaToken, body.code);
  }

  @Post('mfa/toggle')
  @ApiOperation({ summary: 'Enable or disable Email OTP MFA for the signed-in account' })
  async toggleMfa(@Req() req: any, @Body() body: { enabled: boolean }) {
    return this.authService.toggleMfa(req.user, Boolean(body?.enabled));
  }

  @Get('me')
  @ApiOperation({ summary: 'Get authenticated user/client profile and scope' })
  async me(@Req() req: any) {
    return this.authService.getProfile(req.user);
  }
}
