<?php

namespace App\Security\Voter;

use App\Entity\OwnedInterface;
use App\Entity\User;
use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\Authorization\Voter\Vote;
use Symfony\Component\Security\Core\Authorization\Voter\Voter;

/**
 * Données personnelles (profil, progression, journal, projets, certifications, candidatures) : accès réservé au propriétaire.
 *
 * @extends Voter<string, OwnedInterface>
 */
final class OwnerVoter extends Voter
{
    public const MANAGE = 'OWNER_MANAGE';

    protected function supports(string $attribute, mixed $subject): bool
    {
        return self::MANAGE === $attribute && $subject instanceof OwnedInterface;
    }

    protected function voteOnAttribute(string $attribute, mixed $subject, TokenInterface $token, ?Vote $vote = null): bool
    {
        $user = $token->getUser();
        $granted = $user instanceof User && null !== $user->getId() && $subject->getOwner()->getId() === $user->getId();
        if (!$granted) {
            $vote?->addReason('Cette donnée appartient à un autre utilisateur.');
        }

        return $granted;
    }
}
