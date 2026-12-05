<?php

namespace App\Controller;

use App\Dto\CertificationRequest;
use App\Dto\ExamAttemptRequest;
use App\Entity\Certification;
use App\Entity\User;
use App\Security\Voter\OwnerVoter;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

/** Certifications visées et examens (blancs ou officiels). */
#[Route('/api/certifications')]
final class CertificationController extends AbstractController
{
    #[Route('', name: 'api_certifications_list', methods: ['GET'])]
    public function list(#[CurrentUser] User $user, EntityManagerInterface $em): JsonResponse
    {
        $certifications = $em->getRepository(Certification::class)->findBy(['owner' => $user], ['id' => 'ASC']);

        return $this->json(array_map(static fn (Certification $c) => $c->toArray(), $certifications));
    }

    #[Route('', name: 'api_certifications_create', methods: ['POST'])]
    public function create(#[CurrentUser] User $user, #[MapRequestPayload] CertificationRequest $payload, EntityManagerInterface $em): JsonResponse
    {
        if (null !== $em->getRepository(Certification::class)->findOneBy(['owner' => $user, 'code' => $payload->code])) {
            return $this->json(['message' => 'Cette certification est déjà suivie.'], Response::HTTP_CONFLICT);
        }

        $certification = $this->apply(new Certification($user, $payload->code), $payload);
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $certification);
        $em->persist($certification);
        $em->flush();

        return $this->json($certification->toArray(), Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_certifications_update', requirements: ['id' => '\d+'], methods: ['PUT'])]
    public function update(Certification $certification, #[MapRequestPayload] CertificationRequest $payload, EntityManagerInterface $em): JsonResponse
    {
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $certification);
        $this->apply($certification, $payload);
        $em->flush();

        return $this->json($certification->toArray());
    }

    #[Route('/{id}', name: 'api_certifications_delete', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    public function delete(Certification $certification, EntityManagerInterface $em): JsonResponse
    {
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $certification);
        $em->remove($certification);
        $em->flush();

        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }

    #[Route('/{id}/attempts', name: 'api_certifications_attempt_add', requirements: ['id' => '\d+'], methods: ['POST'])]
    public function addAttempt(Certification $certification, #[MapRequestPayload] ExamAttemptRequest $payload, EntityManagerInterface $em): JsonResponse
    {
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $certification);
        $certification->addAttempt(new \DateTimeImmutable($payload->date), $payload->kind, $payload->score);
        $em->flush();

        return $this->json($certification->toArray(), Response::HTTP_CREATED);
    }

    #[Route('/{id}/attempts/{index}', name: 'api_certifications_attempt_delete', requirements: ['id' => '\d+', 'index' => '\d+'], methods: ['DELETE'])]
    public function deleteAttempt(Certification $certification, int $index, EntityManagerInterface $em): JsonResponse
    {
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $certification);
        $certification->removeAttempt($index);
        $em->flush();

        return $this->json($certification->toArray());
    }

    private function apply(Certification $certification, CertificationRequest $payload): Certification
    {
        return $certification->update($payload->status, null === $payload->targetDate ? null : new \DateTimeImmutable($payload->targetDate), $payload->notes);
    }
}
