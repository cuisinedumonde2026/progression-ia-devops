<?php

namespace App\Controller;

use App\Dto\PasswordChangeRequest;
use App\Dto\ProfileRequest;
use App\Dto\RegisterRequest;
use App\Entity\User;
use App\Repository\UserRepository;
use App\Security\Voter\OwnerVoter;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class AuthController extends AbstractController
{
    #[Route('/api/auth/register', name: 'api_register', methods: ['POST'])]
    public function register(
        #[MapRequestPayload] RegisterRequest $payload,
        UserRepository $users,
        UserPasswordHasherInterface $hasher,
        EntityManagerInterface $em,
    ): JsonResponse {
        $user = new User($payload->email);
        if (null !== $users->loadUserByIdentifier($user->getEmail())) {
            return $this->json(['message' => 'Cet email est déjà utilisé.'], Response::HTTP_CONFLICT);
        }

        $user->updateProfile($payload->displayName, 15);
        $user->setPassword($hasher->hashPassword($user, $payload->password));
        $em->persist($user);
        $em->flush();

        return $this->json($user->toArray(), Response::HTTP_CREATED);
    }

    #[Route('/api/me', name: 'api_me', methods: ['GET'])]
    public function me(#[CurrentUser] User $user): JsonResponse
    {
        return $this->json($user->toArray());
    }

    #[Route('/api/me', name: 'api_me_update', methods: ['PATCH'])]
    public function updateMe(#[CurrentUser] User $user, #[MapRequestPayload] ProfileRequest $payload, EntityManagerInterface $em): JsonResponse
    {
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $user);
        $user->updateProfile($payload->displayName, $payload->weeklyGoalHours);
        $em->flush();

        return $this->json($user->toArray());
    }

    #[Route('/api/me/password', name: 'api_me_password', methods: ['POST'])]
    public function changePassword(
        #[CurrentUser] User $user,
        #[MapRequestPayload] PasswordChangeRequest $payload,
        UserPasswordHasherInterface $hasher,
        EntityManagerInterface $em,
    ): JsonResponse {
        $this->denyAccessUnlessGranted(OwnerVoter::MANAGE, $user);
        if (!$hasher->isPasswordValid($user, $payload->currentPassword)) {
            return $this->json(['message' => 'Mot de passe actuel incorrect.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        $user->setPassword($hasher->hashPassword($user, $payload->newPassword));
        $em->flush();

        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }
}
