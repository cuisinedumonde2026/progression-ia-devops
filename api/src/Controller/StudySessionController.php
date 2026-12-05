<?php

namespace App\Controller;

use App\Dto\StudySessionRequest;
use App\Entity\StudySession;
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

/** Journal des sessions de travail. */
#[Route('/api/sessions')]
final class StudySessionController extends AbstractController
{
    #[Route('', name: 'api_sessions_list', methods: ['GET'])]
    public function list(#[CurrentUser] User $user, EntityManagerInterface $em): JsonResponse
    {
        $sessions = $em->getRepository(StudySession::class)->findBy(['owner' => $user], ['date' => 'DESC', 'id' => 'DESC']);

        return $this->json(array_map(static fn (StudySession $s) => $s->toArray(), $sessions));
    }

    #[Route('', name: 'api_sessions_create', methods: ['POST'])]
    public function create(#[CurrentUser] User $user, #[MapRequestPayload] StudySessionRequest $payload, EntityManagerInterface $em): JsonResponse
    {
        $session = $this->apply(new StudySession($user), $payload);
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $session);
        $em->persist($session);
        $em->flush();

        return $this->json($session->toArray(), Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_sessions_update', requirements: ['id' => '\d+'], methods: ['PUT'])]
    public function update(StudySession $session, #[MapRequestPayload] StudySessionRequest $payload, EntityManagerInterface $em): JsonResponse
    {
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $session);
        $this->apply($session, $payload);
        $em->flush();

        return $this->json($session->toArray());
    }

    #[Route('/{id}', name: 'api_sessions_delete', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    public function delete(StudySession $session, EntityManagerInterface $em): JsonResponse
    {
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $session);
        $em->remove($session);
        $em->flush();

        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }

    private function apply(StudySession $session, StudySessionRequest $payload): StudySession
    {
        return $session->update(new \DateTimeImmutable($payload->date), Track::from($payload->track), $payload->minutes, $payload->itemId, $payload->note);
    }
}
