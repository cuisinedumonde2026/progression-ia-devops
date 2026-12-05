<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/** Entrée du journal : une session de travail sur un parcours. */
#[ORM\Entity]
#[ORM\Index(name: 'idx_session_owner_date', fields: ['owner', 'date'])]
class StudySession implements OwnedInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(type: Types::DATE_IMMUTABLE)]
    private \DateTimeImmutable $date;

    #[ORM\Column(length: 10, enumType: Track::class)]
    private Track $track;

    #[ORM\Column(type: Types::SMALLINT)]
    private int $minutes;

    #[ORM\Column(length: 80, nullable: true)]
    private ?string $itemId = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $note = null;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private User $owner,
    ) {
    }

    public function getOwner(): User
    {
        return $this->owner;
    }

    public function update(\DateTimeImmutable $date, Track $track, int $minutes, ?string $itemId, ?string $note): static
    {
        $this->date = $date;
        $this->track = $track;
        $this->minutes = $minutes;
        $this->itemId = $itemId ?: null;
        $this->note = null === $note || '' === trim($note) ? null : trim($note);

        return $this;
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'date' => $this->date->format('Y-m-d'),
            'track' => $this->track->value,
            'minutes' => $this->minutes,
            'itemId' => $this->itemId,
            'note' => $this->note,
        ];
    }
}
