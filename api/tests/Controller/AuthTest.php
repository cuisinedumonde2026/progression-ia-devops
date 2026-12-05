<?php

namespace App\Tests\Controller;

use App\Tests\Support\ApiTestTrait;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class AuthTest extends WebTestCase
{
    use ApiTestTrait;

    public function testRegisterThenLoginIgnoringEmailCase(): void
    {
        $created = $this->json('POST', '/api/auth/register', ['email' => 'Uma@Example.com', 'password' => self::PASSWORD, 'displayName' => 'Uma'], 201);
        self::assertSame('uma@example.com', $created['email']);
        self::assertSame(15, $created['weeklyGoalHours']);

        $token = $this->token('UMA@example.com ');
        self::assertSame('Uma', $this->json('GET', '/api/me', token: $token)['displayName']);
    }

    public function testRegisterRejectsDuplicateEmail(): void
    {
        $this->createUser('uma@example.com');

        $this->json('POST', '/api/auth/register', ['email' => 'UMA@example.com', 'password' => self::PASSWORD], 409);
    }

    public function testRegisterValidatesPayload(): void
    {
        $this->json('POST', '/api/auth/register', ['email' => 'pas-un-email', 'password' => 'court'], 422);
    }

    public function testRefreshReturnsNewToken(): void
    {
        $this->createUser('uma@example.com');
        $login = $this->json('POST', '/api/auth/login', ['email' => 'uma@example.com', 'password' => self::PASSWORD]);

        self::assertArrayHasKey('token', $this->json('POST', '/api/auth/refresh', ['refresh_token' => $login['refresh_token']]));
    }

    public function testLoginIsThrottledAfterFiveFailures(): void
    {
        $email = uniqid('throttle', true).'@example.com';
        $this->createUser($email);

        for ($i = 0; $i < 5; ++$i) {
            $this->json('POST', '/api/auth/login', ['email' => $email, 'password' => 'wrong'], 401);
        }
        $this->json('POST', '/api/auth/login', ['email' => $email, 'password' => self::PASSWORD], 401);
    }

    public function testProfileAndPasswordUpdate(): void
    {
        $this->createUser('uma@example.com');
        $token = $this->token('uma@example.com');

        $me = $this->json('PATCH', '/api/me', ['displayName' => 'Uma R.', 'weeklyGoalHours' => 18], token: $token);
        self::assertSame(18, $me['weeklyGoalHours']);
        $this->json('PATCH', '/api/me', ['weeklyGoalHours' => 0], 422, $token);

        $this->json('POST', '/api/me/password', ['currentPassword' => 'mauvais', 'newPassword' => 'NouveauMdp1'], 422, $token);
        $this->json('POST', '/api/me/password', ['currentPassword' => self::PASSWORD, 'newPassword' => 'NouveauMdp1'], 204, $token);
        $this->json('POST', '/api/auth/login', ['email' => 'uma@example.com', 'password' => 'NouveauMdp1']);
    }

    public function testApiRequiresAuthenticationExceptHealth(): void
    {
        $this->json('GET', '/api/me', expectedStatus: 401);
        self::assertSame('ok', $this->json('GET', '/api/health')['status']);
    }
}
