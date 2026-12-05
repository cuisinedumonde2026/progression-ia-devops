<?php

namespace App\Controller;

use App\Dto\JobApplicationRequest;
use App\Entity\JobApplication;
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

/** Suivi des candidatures. */
#[Route('/api/applications')]
final class JobApplicationController extends AbstractController
{
    #[Route('', name: 'api_applications_list', methods: ['GET'])]
    public function list(#[CurrentUser] User $user, EntityManagerInterface $em): JsonResponse
    {
        $applications = $em->getRepository(JobApplication::class)->findBy(['owner' => $user], ['id' => 'DESC']);

        return $this->json(array_map(static fn (JobApplication $a) => $a->toArray(), $applications));
    }

    #[Route('', name: 'api_applications_create', methods: ['POST'])]
    public function create(#[CurrentUser] User $user, #[MapRequestPayload] JobApplicationRequest $payload, EntityManagerInterface $em): JsonResponse
    {
        $application = $this->apply(new JobApplication($user), $payload);
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $application);
        $em->persist($application);
        $em->flush();

        return $this->json($application->toArray(), Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_applications_update', requirements: ['id' => '\d+'], methods: ['PUT'])]
    public function update(JobApplication $application, #[MapRequestPayload] JobApplicationRequest $payload, EntityManagerInterface $em): JsonResponse
    {
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $application);
        $this->apply($application, $payload);
        $em->flush();

        return $this->json($application->toArray());
    }

    #[Route('/{id}', name: 'api_applications_delete', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    public function delete(JobApplication $application, EntityManagerInterface $em): JsonResponse
    {
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $application);
        $em->remove($application);
        $em->flush();

        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }

    private function apply(JobApplication $application, JobApplicationRequest $payload): JobApplication
    {
        return $application->update(
            $payload->company,
            $payload->position,
            null === $payload->track ? null : Track::from($payload->track),
            $payload->status,
            null === $payload->appliedAt ? null : new \DateTimeImmutable($payload->appliedAt),
            $payload->url,
            $payload->notes,
        );
    }
}
