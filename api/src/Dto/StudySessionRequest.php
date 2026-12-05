<?php

namespace App\Dto;

use App\Entity\Track;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class StudySessionRequest
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Date]
        public string $date = '',

        #[Assert\Choice(choices: Track::VALUES)]
        public string $track = '',

        #[Assert\Range(min: 5, max: 960)]
        public int $minutes = 0,

        #[Assert\Regex('/^[a-z0-9-]{1,80}$/')]
        public ?string $itemId = null,

        #[Assert\Length(max: 2000)]
        public ?string $note = null,
    ) {
    }
}
