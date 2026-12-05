<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

/** Sonde de santé pour Docker et le déploiement : ne touche pas la base. */
final class HealthController extends AbstractController
{
    #[Route('/api/health', name: 'api_health', methods: ['GET'])]
    public function __invoke(#[Autowire('%kernel.project_dir%')] string $projectDir): JsonResponse
    {
        $sha = @file_get_contents($projectDir.'/.deploy-sha');

        return $this->json(['status' => 'ok', 'version' => false === $sha ? 'dev' : $sha]);
    }
}
