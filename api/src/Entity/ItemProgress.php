<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

/** Notion du parcours cochée par l'utilisateur (l'identifiant vient du contenu statique du site). */
#[ORM\Entity]
#[ORM\UniqueConstraint(name: 'uniq_progress_owner_item', fields: ['owner', 'itemId'])]
class ItemProgress implements OwnedInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    private \DateTimeImmutable $completedAt;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private User $owner,
        #[ORM\Column(length: 80)]
        private string $itemId,
    ) {
        $this->completedAt = new \DateTimeImmutable();
    }

    public function getOwner(): User
    {
        return $this->owner;
    }

    /** @return array{itemId: string, completedAt: string} */
    public function toArray(): array
    {
        return ['itemId' => $this->itemId, 'completedAt' => $this->completedAt->format(\DATE_ATOM)];
    }
}
