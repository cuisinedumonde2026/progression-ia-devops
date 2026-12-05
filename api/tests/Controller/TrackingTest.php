<?php

namespace App\Tests\Controller;

use App\Tests\Support\ApiTestTrait;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class TrackingTest extends WebTestCase
{
    use ApiTestTrait;

    public function testProgressCheckIsIdempotentAndPersonal(): void
    {
        $this->createUser('uma@example.com');
        $this->createUser('autre@example.com');
        $uma = $this->token('uma@example.com');
        $other = $this->token('autre@example.com');

        $this->json('PUT', '/api/progress/devops-linux-shell', token: $uma, expectedStatus: 201);
        $this->json('PUT', '/api/progress/devops-linux-shell', token: $uma);
        self::assertCount(1, $this->json('GET', '/api/progress', token: $uma));
        self::assertCount(0, $this->json('GET', '/api/progress', token: $other));

        $this->json('DELETE', '/api/progress/devops-linux-shell', token: $uma, expectedStatus: 204);
        self::assertCount(0, $this->json('GET', '/api/progress', token: $uma));
    }

    public function testSessionsCrudAndOwnership(): void
    {
        $this->createUser('uma@example.com');
        $this->createUser('autre@example.com');
        $uma = $this->token('uma@example.com');
        $other = $this->token('autre@example.com');

        $session = $this->json('POST', '/api/sessions', ['date' => '2026-12-05', 'track' => 'ia', 'minutes' => 90, 'note' => 'Bases de Python'], 201, $uma);
        $this->json('POST', '/api/sessions', ['date' => '2026-12-05', 'track' => 'cuisine', 'minutes' => 90], 422, $uma);

        $this->json('PUT', '/api/sessions/'.$session['id'], ['date' => '2026-12-05', 'track' => 'ia', 'minutes' => 30], 403, $other);
        $this->json('DELETE', '/api/sessions/'.$session['id'], expectedStatus: 403, token: $other);

        $updated = $this->json('PUT', '/api/sessions/'.$session['id'], ['date' => '2026-12-06', 'track' => 'devops', 'minutes' => 60], token: $uma);
        self::assertSame(['2026-12-06', 'devops', 60, null], [$updated['date'], $updated['track'], $updated['minutes'], $updated['note']]);

        $this->json('DELETE', '/api/sessions/'.$session['id'], expectedStatus: 204, token: $uma);
        self::assertSame([], $this->json('GET', '/api/sessions', token: $uma));
    }

    public function testProjectsCrudAndOwnership(): void
    {
        $this->createUser('uma@example.com');
        $this->createUser('autre@example.com');
        $uma = $this->token('uma@example.com');
        $other = $this->token('autre@example.com');

        $project = $this->json('POST', '/api/projects', ['track' => 'devops', 'title' => 'Pipeline CI', 'curriculumKey' => 'devops-p2'], 201, $uma);
        self::assertSame('todo', $project['status']);
        $this->json('POST', '/api/projects', ['track' => 'devops', 'title' => 'X', 'repoUrl' => 'pas une url'], 422, $uma);

        $this->json('PUT', '/api/projects/'.$project['id'], ['track' => 'devops', 'title' => 'Pirate'], 403, $other);
        $done = $this->json('PUT', '/api/projects/'.$project['id'], ['track' => 'devops', 'title' => 'Pipeline CI', 'status' => 'done', 'repoUrl' => 'https://github.com/uma/ci'], token: $uma);
        self::assertSame('done', $done['status']);
        self::assertCount(1, $this->json('GET', '/api/projects', token: $uma));
        self::assertCount(0, $this->json('GET', '/api/projects', token: $other));
    }

    public function testCertificationsWithAttempts(): void
    {
        $this->createUser('uma@example.com');
        $this->createUser('autre@example.com');
        $uma = $this->token('uma@example.com');
        $other = $this->token('autre@example.com');

        $cert = $this->json('POST', '/api/certifications', ['code' => 'aws-ccp', 'status' => 'preparing', 'targetDate' => '2027-03-01'], 201, $uma);
        $this->json('POST', '/api/certifications', ['code' => 'aws-ccp'], 409, $uma);

        $this->json('POST', '/api/certifications/'.$cert['id'].'/attempts', ['date' => '2027-02-01', 'kind' => 'mock', 'score' => 72], 403, $other);
        $this->json('POST', '/api/certifications/'.$cert['id'].'/attempts', ['date' => '2027-02-10', 'kind' => 'mock', 'score' => 81], 201, $uma);
        $cert = $this->json('POST', '/api/certifications/'.$cert['id'].'/attempts', ['date' => '2027-02-01', 'kind' => 'mock', 'score' => 72], 201, $uma);
        self::assertSame([72, 81], array_column($cert['attempts'], 'score'));

        $cert = $this->json('DELETE', '/api/certifications/'.$cert['id'].'/attempts/0', token: $uma);
        self::assertSame([81], array_column($cert['attempts'], 'score'));

        $this->json('DELETE', '/api/certifications/'.$cert['id'], expectedStatus: 403, token: $other);
        $this->json('DELETE', '/api/certifications/'.$cert['id'], expectedStatus: 204, token: $uma);
    }

    public function testApplicationsCrudAndOwnership(): void
    {
        $this->createUser('uma@example.com');
        $this->createUser('autre@example.com');
        $uma = $this->token('uma@example.com');
        $other = $this->token('autre@example.com');

        $app = $this->json('POST', '/api/applications', ['company' => 'OVHcloud', 'position' => 'Ingénieur DevOps junior', 'track' => 'devops', 'appliedAt' => '2027-04-01'], 201, $uma);
        $this->json('PUT', '/api/applications/'.$app['id'], ['company' => 'X', 'position' => 'Y'], 403, $other);
        $app = $this->json('PUT', '/api/applications/'.$app['id'], ['company' => 'OVHcloud', 'position' => 'Ingénieur DevOps junior', 'status' => 'interview'], token: $uma);
        self::assertSame(['interview', null], [$app['status'], $app['track']]);
        $this->json('DELETE', '/api/applications/'.$app['id'], expectedStatus: 204, token: $uma);
        self::assertSame([], $this->json('GET', '/api/applications', token: $uma));
    }
}
