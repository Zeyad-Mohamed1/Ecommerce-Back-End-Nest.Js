import { Body, Controller, Param, Post, ValidationPipe } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { ChangePasswordDto, ResetPasswordDto, SignInDto, SignUpDto } from './Dto/auth.dto';

@Throttle({ strict: { ttl: 60000, limit: 5 } })
@Controller('v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  //  @docs   Sign Up
  //  @Route  POST /api/v1/auth/sign-up
  //  @access Public
  @Post('sign-up')
  signUp(
    @Body(new ValidationPipe({ forbidNonWhitelisted: true }))
    signUpDto: SignUpDto,
  ) {
    return this.authService.signUp(signUpDto);
  }
  //  @docs   Sign In
  //  @Route  POST /api/v1/auth/sign-in
  //  @access Public
  @Post('sign-in')
  signIn(
    @Body(new ValidationPipe({ forbidNonWhitelisted: true }))
    signInDto: SignInDto,
  ) {
    return this.authService.signIn(signInDto);
  }
  //  @docs   Any User Can Reset Password
  //  @Route  POST /api/v1/auth/reset-password
  //  @access Public
  @Post('reset-password')
  resetPassword(
    @Body(new ValidationPipe({ forbidNonWhitelisted: true }))
    email: ResetPasswordDto,
  ) {
    return this.authService.resetPassword(email);
  }
  //  @docs   Any User Can Verify Code
  //  @Route  POST /api/v1/auth/verify-code
  //  @access Public
  @Post('verify-code')
  verifyCode(
    @Body(new ValidationPipe({ forbidNonWhitelisted: true }))
    verifyCode: {
      email: string;
      code: string;
    },
  ) {
    return this.authService.verifyCode(verifyCode);
  }

  //  @docs   Any User Can change password
  //  @Route  POST /api/v1/auth/change-password
  //  @access Private for users=> admin, user
  @Post('change-password')
  changePassword(
    @Body(new ValidationPipe({ forbidNonWhitelisted: true }))
    changePasswordData: ChangePasswordDto,
  ) {
    return this.authService.changePassword(changePasswordData);
  }

  //  @docs   Any User Can loged can refresh token
  //  @Route  POST /api/v1/auth/refresh-token/:refresh_token
  //  @access Private for users=> admin, user (loged)
  @Post('refresh-token/:refresh_token')
  refreshToken(@Param('refresh_token') refresh_token: string) {
    return this.authService.refreshToken(refresh_token);
  }
}
