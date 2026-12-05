<?php

namespace App\Controller;

use App\Dto\ProjectRequest;
use App\Entity\Project;
use App\Entity\Track;
use App\Entity\User;
use App\Security\Voter\OwnerVoter;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

/** Projets de portfolio. */
#[Route('/api/projects')]
final class ProjectController extends AbstractController
{
    #[Route('', name: 'api_projects_list', methods: ['GET'])]
    public function list(#[CurrentUser] User $user, EntityManagerInterface $em): JsonResponse
    {
        $projects = $em->getRepository(Project::class)->findBy(['owner' => $user], ['updatedAt' => 'DESC']);

        return $this->json(array_map(static fn (Project $p) => $p->toArray(), $projects));
    }

    #[Route('', name: 'api_projects_create', methods: ['POST'])]
    public function create(#[CurrentUser] User $user, #[MapRequestPayload] ProjectRequest $payload, EntityManagerInterface $em): JsonResponse
    {
        $project = $this->apply(new Project($user), $payload);
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $project);
        $em->persist($project);
        $em->flush();

        return $this->json($project->toArray(), Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_projects_update', requirements: ['id' => '\d+'], methods: ['PUT'])]
    public function update(Project $project, #[MapRequestPayload] ProjectRequest $payload, EntityManagerInterface $em): JsonResponse
    {
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $project);
        $this->apply($project, $payload);
        $em->flush();

        return $this->json($project->toArray());
    }

    #[Route('/{id}', name: 'api_projects_delete', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    public function delete(Project $project, EntityManagerInterface $em): JsonResponse
    {
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $project);
        $em->remove($project);
        $em->flush();

        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }

    private function apply(Project $project, ProjectRequest $payload): Project
    {
        return $project->update(Track::from($payload->track), $payload->title, $payload->description, $payload->repoUrl, $payload->status, $payload->curriculumKey);
    }
}
