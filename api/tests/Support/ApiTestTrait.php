<?php

namespace App\Tests\Support;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

trait ApiTestTrait
{
    private const PASSWORD = 'Password1';

    private KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = static::createClient();
        static::getContainer()->get(EntityManagerInterface::class)->getConnection()
            ->executeStatement('TRUNCATE "user", refresh_tokens RESTART IDENTITY CASCADE');
    }

    private function createUser(string $email): User
    {
        $container = static::getContainer();
        $user = new User($email);
        $user->setPassword($container->get(UserPasswordHasherInterface::class)->hashPassword($user, self::PASSWORD));
        $em = $container->get(EntityManagerInterface::class);
        $em->persist($user);
        $em->flush();

        return $user;
    }

    private function token(string $email): string
    {
        return $this->json('POST', '/api/auth/login', ['email' => $email, 'password' => self::PASSWORD])['token'];
    }

    /**
     * @param array<string, mixed>|null $body
     *
     * @return array<mixed>
     */
    private function json(string $method, string $uri, ?array $body = null, int $expectedStatus = 200, ?string $token = null): array
    {
        $server = ['CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json'];
        if (null !== $token) {
            $server['HTTP_AUTHORIZATION'] = 'Bearer '.$token;
        }

        $this->client->request($method, $uri, server: $server, content: null === $body ? null : json_encode($body, \JSON_THROW_ON_ERROR));
        self::assertResponseStatusCodeSame($expectedStatus);

        return json_decode((string) $this->client->getResponse()->getContent(), true) ?? [];
    }
}
