<?php

namespace App\Controller;

use App\Entity\ItemProgress;
use App\Entity\User;
use App\Security\Voter\OwnerVoter;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

/** Notions cochées dans les parcours. */
#[Route('/api/progress')]
final class ProgressController extends AbstractController
{
    #[Route('', name: 'api_progress_list', methods: ['GET'])]
    public function list(#[CurrentUser] User $user, EntityManagerInterface $em): JsonResponse
    {
        $items = $em->getRepository(ItemProgress::class)->findBy(['owner' => $user], ['completedAt' => 'ASC']);

        return $this->json(array_map(static fn (ItemProgress $p) => $p->toArray(), $items));
    }

    #[Route('/{itemId}', name: 'api_progress_check', requirements: ['itemId' => '[a-z0-9-]{1,80}'], methods: ['PUT'])]
    public function check(string $itemId, #[CurrentUser] User $user, EntityManagerInterface $em): JsonResponse
    {
        $progress = $em->getRepository(ItemProgress::class)->findOneBy(['owner' => $user, 'itemId' => $itemId]);
        if (null !== $progress) {
            return $this->json($progress->toArray());
        }

        $progress = new ItemProgress($user, $itemId);
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $progress);
        $em->persist($progress);
        $em->flush();

        return $this->json($progress->toArray(), Response::HTTP_CREATED);
    }

    #[Route('/{itemId}', name: 'api_progress_uncheck', requirements: ['itemId' => '[a-z0-9-]{1,80}'], methods: ['DELETE'])]
    public function uncheck(string $itemId, #[CurrentUser] User $user, EntityManagerInterface $em): JsonResponse
    {
        $progress = $em->getRepository(ItemProgress::class)->findOneBy(['owner' => $user, 'itemId' => $itemId]);
        if (null !== $progress) {
            $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $progress);
            $em->remove($progress);
            $em->flush();
        }

        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }
}
